from fastapi import FastAPI, APIRouter, Depends, HTTPException, status, Header, Request, Response
from fastapi.responses import JSONResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional, Dict
import uuid
from datetime import datetime, timezone, timedelta
import hashlib
import hmac
import aiohttp
from emergentintegrations.payments.stripe.checkout import StripeCheckout, CheckoutSessionResponse, CheckoutStatusResponse, CheckoutSessionRequest

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Initialize Stripe
STRIPE_API_KEY = os.getenv('STRIPE_API_KEY', 'sk_test_emergent')

# EMERGENT AUTH CONFIG
EMERGENT_AUTH_URL = "https://demobackend.emergentagent.com/auth/v1/env/oauth/session-data"

# Pydantic Models
class User(BaseModel):
    user_id: str
    email: str
    name: str
    picture: Optional[str] = None
    balance: Dict[str, int] = Field(default_factory=lambda: {"coins": 1000, "gems": 50, "energy": 100})
    territories: List[str] = Field(default_factory=list)
    miners: List[Dict] = Field(default_factory=list)
    season_pass: Dict = Field(default_factory=lambda: {"tier": "free", "level": 1, "claimed_rewards": []})
    ship: Dict = Field(default_factory=lambda: {
        "id": "cruiser",
        "name": "PHOENIX CRUISER",
        "image": "/ship1.gif",
        "stats": {"speed": 3, "shields": 4, "firepower": 3, "sensors": 4}
    })
    character: Dict = Field(default_factory=lambda: {
        "skin": "#ffd4a3",
        "hairColor": "#2c1810",
        "hairStyle": "short",
        "suitColor": "#4169e1",
        "suitStyle": "pilot",
        "accessory": "none"
    })
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    
class UserSession(BaseModel):
    session_token: str
    user_id: str
    expires_at: datetime
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class SessionRequest(BaseModel):
    session_id: str

class MinigameScore(BaseModel):
    user_id: str
    game_type: str
    score: int
    energy_earned: int
    played_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class MinigameScoreCreate(BaseModel):
    game_type: str
    score: int

class CheckoutRequest(BaseModel):
    package_id: str
    origin_url: str

class AdRewardRequest(BaseModel):
    reward_amount: int
    reward_type: str
    ad_unit_id: str

class TerritoryClaimRequest(BaseModel):
    territory_id: str

class MinerPurchaseRequest(BaseModel):
    miner_type: str

class CharacterUpdateRequest(BaseModel):
    character: Dict

class ShipUpdateRequest(BaseModel):
    ship: Dict

# Helper: Get current user from session token
async def get_current_user(authorization: Optional[str] = Header(None), request: Request = None):
    # REMINDER: DO NOT HARDCODE THE URL, OR ADD ANY FALLBACKS OR REDIRECT URLS, THIS BREAKS THE AUTH
    session_token = None
    
    # Try cookie first
    if request:
        session_token = request.cookies.get("session_token")
    
    # Fallback to Authorization header
    if not session_token and authorization:
        if authorization.startswith("Bearer "):
            session_token = authorization.replace("Bearer ", "")
    
    if not session_token:
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    # Get session from database
    session_doc = await db.user_sessions.find_one({"session_token": session_token}, {"_id": 0})
    
    if not session_doc:
        raise HTTPException(status_code=401, detail="Invalid session")
    
    # Check expiration
    expires_at = session_doc["expires_at"]
    if isinstance(expires_at, str):
        expires_at = datetime.fromisoformat(expires_at)
    if expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=timezone.utc)
    if expires_at < datetime.now(timezone.utc):
        raise HTTPException(status_code=401, detail="Session expired")
    
    # Get user
    user_doc = await db.users.find_one({"user_id": session_doc["user_id"]}, {"_id": 0})
    
    if not user_doc:
        raise HTTPException(status_code=404, detail="User not found")
    
    return User(**user_doc)

# AUTH ENDPOINTS
@api_router.post("/auth/session")
async def create_session(request: SessionRequest, response: Response):
    """Exchange session_id for user data and create session"""
    try:
        async with aiohttp.ClientSession() as session:
            headers = {"X-Session-ID": request.session_id}
            async with session.get(EMERGENT_AUTH_URL, headers=headers) as resp:
                if resp.status != 200:
                    raise HTTPException(status_code=400, detail="Invalid session_id")
                
                auth_data = await resp.json()
        
        # Create or update user
        user_id = f"user_{uuid.uuid4().hex[:12]}"
        existing_user = await db.users.find_one({"email": auth_data["email"]}, {"_id": 0})
        
        if existing_user:
            user_id = existing_user["user_id"]
            # Update user info
            await db.users.update_one(
                {"user_id": user_id},
                {"$set": {"name": auth_data["name"], "picture": auth_data.get("picture")}}
            )
        else:
            # Create new user
            new_user = User(
                user_id=user_id,
                email=auth_data["email"],
                name=auth_data["name"],
                picture=auth_data.get("picture")
            )
            await db.users.insert_one(new_user.model_dump())
        
        # Create session
        session_token = auth_data["session_token"]
        expires_at = datetime.now(timezone.utc) + timedelta(days=7)
        
        session_obj = UserSession(
            session_token=session_token,
            user_id=user_id,
            expires_at=expires_at
        )
        
        await db.user_sessions.insert_one(session_obj.model_dump())
        
        # Set cookie
        response.set_cookie(
            key="session_token",
            value=session_token,
            httponly=True,
            secure=True,
            samesite="none",
            max_age=7*24*60*60,
            path="/"
        )
        
        # Get full user data
        user_doc = await db.users.find_one({"user_id": user_id}, {"_id": 0})
        
        return {"success": True, "user": user_doc}
        
    except Exception as e:
        logging.error(f"Session creation error: {e}")
        raise HTTPException(status_code=500, detail="Failed to create session")

@api_router.get("/auth/me")
async def get_me(current_user: User = Depends(get_current_user)):
    """Get current user data"""
    return current_user

@api_router.post("/auth/logout")
async def logout(response: Response, current_user: User = Depends(get_current_user)):
    """Logout user and clear session"""
    await db.user_sessions.delete_many({"user_id": current_user.user_id})
    response.delete_cookie("session_token", path="/")
    return {"success": True, "message": "Logged out successfully"}

# GAME ENDPOINTS
@api_router.get("/game/stats")
async def get_game_stats(current_user: User = Depends(get_current_user)):
    """Get player game statistics"""
    # Get minigame scores
    scores = await db.minigame_scores.find({"user_id": current_user.user_id}, {"_id": 0}).to_list(100)
    
    total_games_played = len(scores)
    total_energy_earned = sum(s.get("energy_earned", 0) for s in scores)
    
    return {
        "user": current_user,
        "stats": {
            "total_games_played": total_games_played,
            "total_energy_earned": total_energy_earned,
            "territories_owned": len(current_user.territories),
            "active_miners": len(current_user.miners)
        }
    }

@api_router.post("/game/minigame/score")
async def submit_minigame_score(score_data: MinigameScoreCreate, current_user: User = Depends(get_current_user)):
    """Submit minigame score and earn energy"""
    # Calculate energy based on score
    energy_earned = min(score_data.score // 10, 50)  # Max 50 energy per game
    
    # Save score
    score_obj = MinigameScore(
        user_id=current_user.user_id,
        game_type=score_data.game_type,
        score=score_data.score,
        energy_earned=energy_earned
    )
    await db.minigame_scores.insert_one(score_obj.model_dump())
    
    # Update user energy
    await db.users.update_one(
        {"user_id": current_user.user_id},
        {"$inc": {"balance.energy": energy_earned}}
    )
    
    return {
        "success": True,
        "energy_earned": energy_earned,
        "message": f"Earned {energy_earned} energy!"
    }

@api_router.post("/game/territory/claim")
async def claim_territory(territory_req: TerritoryClaimRequest, current_user: User = Depends(get_current_user)):
    """Claim a new territory"""
    # Define valid territories and costs
    VALID_TERRITORIES = {
        "alpha_centauri": 500,
        "proxima_b": 800,
        "kepler_452b": 1200,
        "trappist_1e": 2000,
        "betelgeuse": 3500,
        "andromeda": 5000
    }
    
    # Validate territory ID
    if territory_req.territory_id not in VALID_TERRITORIES:
        raise HTTPException(status_code=400, detail="Invalid territory ID")
    
    # Check if already claimed
    if territory_req.territory_id in current_user.territories:
        raise HTTPException(status_code=400, detail="Territory already claimed")
    
    # Get cost for this territory
    cost = VALID_TERRITORIES[territory_req.territory_id]
    
    # Check if user has enough coins
    if current_user.balance.get("coins", 0) < cost:
        raise HTTPException(status_code=400, detail=f"Insufficient coins. Need {cost} coins")
    
    # Claim territory
    await db.users.update_one(
        {"user_id": current_user.user_id},
        {
            "$push": {"territories": territory_req.territory_id},
            "$inc": {"balance.coins": -cost}
        }
    )
    
    return {"success": True, "message": "Territory claimed!"}

@api_router.post("/game/miner/purchase")
async def purchase_miner(miner_req: MinerPurchaseRequest, current_user: User = Depends(get_current_user)):
    """Purchase a mining unit"""
    MINER_COSTS = {
        "basic": {"coins": 200, "power": 1},
        "advanced": {"coins": 800, "power": 5},
        "elite": {"coins": 2000, "power": 15}
    }
    
    if miner_req.miner_type not in MINER_COSTS:
        raise HTTPException(status_code=400, detail="Invalid miner type")
    
    cost = MINER_COSTS[miner_req.miner_type]["coins"]
    power = MINER_COSTS[miner_req.miner_type]["power"]
    
    if current_user.balance.get("coins", 0) < cost:
        raise HTTPException(status_code=400, detail="Insufficient coins")
    
    # Purchase miner
    miner = {
        "id": str(uuid.uuid4()),
        "type": miner_req.miner_type,
        "power": power,
        "purchased_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.users.update_one(
        {"user_id": current_user.user_id},
        {
            "$push": {"miners": miner},
            "$inc": {"balance.coins": -cost}
        }
    )
    
    return {"success": True, "miner": miner, "message": f"{miner_req.miner_type.capitalize()} miner purchased!"}

# CHARACTER CUSTOMIZATION
@api_router.post("/game/character/update")
async def update_character(char_req: CharacterUpdateRequest, current_user: User = Depends(get_current_user)):
    """Update character appearance"""
    await db.users.update_one(
        {"user_id": current_user.user_id},
        {"$set": {"character": char_req.character}}
    )
    
    return {"success": True, "message": "Character updated!", "character": char_req.character}

# SHIP CUSTOMIZATION
@api_router.post("/game/ship/update")
async def update_ship(ship_req: ShipUpdateRequest, current_user: User = Depends(get_current_user)):
    """Update selected ship"""
    await db.users.update_one(
        {"user_id": current_user.user_id},
        {"$set": {"ship": ship_req.ship}}
    )
    
    return {"success": True, "message": "Ship updated!", "ship": ship_req.ship}

# AD REWARD ENDPOINTS
@api_router.post("/ads/reward")
async def claim_ad_reward(reward_req: AdRewardRequest, current_user: User = Depends(get_current_user)):
    """Claim reward for watching an ad"""
    # Validate reward amount (max 100 coins per ad)
    if reward_req.reward_amount > 100 or reward_req.reward_amount < 1:
        raise HTTPException(status_code=400, detail="Invalid reward amount")
    
    # Check daily limit (max 10 ads per day)
    today_start = datetime.now(timezone.utc).replace(hour=0, minute=0, second=0, microsecond=0)
    ad_count = await db.ad_rewards.count_documents({
        "user_id": current_user.user_id,
        "claimed_at": {"$gte": today_start}
    })
    
    if ad_count >= 10:
        raise HTTPException(status_code=400, detail="Daily ad limit reached")
    
    # Record ad reward
    ad_reward = {
        "user_id": current_user.user_id,
        "ad_unit_id": reward_req.ad_unit_id,
        "reward_amount": reward_req.reward_amount,
        "reward_type": reward_req.reward_type,
        "claimed_at": datetime.now(timezone.utc)
    }
    await db.ad_rewards.insert_one(ad_reward)
    
    # Update user balance
    await db.users.update_one(
        {"user_id": current_user.user_id},
        {"$inc": {f"balance.{reward_req.reward_type}": reward_req.reward_amount}}
    )
    
    # Get updated balance
    updated_user = await db.users.find_one({"user_id": current_user.user_id}, {"_id": 0})
    
    return {
        "success": True,
        "message": f"Earned {reward_req.reward_amount} {reward_req.reward_type}!",
        "new_balance": updated_user["balance"]
    }

# STRIPE PAYMENT ENDPOINTS
@api_router.post("/payments/checkout")
async def create_checkout(checkout_req: CheckoutRequest, current_user: User = Depends(get_current_user), request: Request = None):
    """Create Stripe checkout session for season pass"""
    PACKAGES = {
        "season_pass_premium": {"amount": 9.99, "description": "Premium Season Pass"},
        "energy_boost_small": {"amount": 2.99, "description": "500 Energy"},
        "energy_boost_large": {"amount": 9.99, "description": "2500 Energy"}
    }
    
    if checkout_req.package_id not in PACKAGES:
        raise HTTPException(status_code=400, detail="Invalid package")
    
    package = PACKAGES[checkout_req.package_id]
    
    # Build URLs dynamically
    success_url = f"{checkout_req.origin_url}/payment-success?session_id={{CHECKOUT_SESSION_ID}}"
    cancel_url = f"{checkout_req.origin_url}/dashboard"
    
    try:
        host_url = str(request.base_url)
        webhook_url = f"{host_url}api/webhook/stripe"
        stripe_checkout = StripeCheckout(api_key=STRIPE_API_KEY, webhook_url=webhook_url)
        
        checkout_request = CheckoutSessionRequest(
            amount=package["amount"],
            currency="usd",
            success_url=success_url,
            cancel_url=cancel_url,
            metadata={
                "user_id": current_user.user_id,
                "package_id": checkout_req.package_id
            }
        )
        
        session = await stripe_checkout.create_checkout_session(checkout_request)
        
        # Record transaction
        transaction = {
            "session_id": session.session_id,
            "user_id": current_user.user_id,
            "package_id": checkout_req.package_id,
            "amount": package["amount"],
            "currency": "usd",
            "payment_status": "pending",
            "created_at": datetime.now(timezone.utc)
        }
        await db.payment_transactions.insert_one(transaction)
        
        return {"checkout_url": session.url, "session_id": session.session_id}
        
    except Exception as e:
        logging.error(f"Checkout error: {e}")
        raise HTTPException(status_code=500, detail="Failed to create checkout session")

@api_router.get("/payments/status/{session_id}")
async def get_payment_status(session_id: str, current_user: User = Depends(get_current_user), request: Request = None):
    """Check payment status"""
    try:
        host_url = str(request.base_url)
        webhook_url = f"{host_url}api/webhook/stripe"
        stripe_checkout = StripeCheckout(api_key=STRIPE_API_KEY, webhook_url=webhook_url)
        
        status = await stripe_checkout.get_checkout_status(session_id)
        
        # Update transaction if paid
        if status.payment_status == "paid":
            transaction = await db.payment_transactions.find_one({"session_id": session_id})
            
            if transaction and transaction.get("payment_status") != "paid":
                # Update transaction
                await db.payment_transactions.update_one(
                    {"session_id": session_id},
                    {"$set": {"payment_status": "paid"}}
                )
                
                # Grant rewards
                package_id = transaction.get("package_id")
                if package_id == "season_pass_premium":
                    await db.users.update_one(
                        {"user_id": current_user.user_id},
                        {"$set": {"season_pass.tier": "premium"}}
                    )
                elif "energy_boost" in package_id:
                    energy_amount = 500 if "small" in package_id else 2500
                    await db.users.update_one(
                        {"user_id": current_user.user_id},
                        {"$inc": {"balance.energy": energy_amount}}
                    )
        
        return {"status": status.payment_status, "session_id": session_id}
        
    except Exception as e:
        logging.error(f"Payment status error: {e}")
        raise HTTPException(status_code=500, detail="Failed to check payment status")

# DEMO/TEST ENDPOINT - For testing only
@api_router.post("/auth/demo")
async def create_demo_session(response: Response):
    """Create a demo session for testing"""
    demo_user_id = "demo_user_001"
    demo_email = "demo@doxa-explorer.com"
    demo_name = "DEMO EXPLORER"
    
    # Check if demo user exists
    existing_user = await db.users.find_one({"user_id": demo_user_id}, {"_id": 0})
    
    if not existing_user:
        # Create demo user
        new_user = User(
            user_id=demo_user_id,
            email=demo_email,
            name=demo_name,
            picture=None
        )
        await db.users.insert_one(new_user.model_dump())
    
    # Create session
    session_token = f"demo_session_{uuid.uuid4().hex[:16]}"
    expires_at = datetime.now(timezone.utc) + timedelta(days=7)
    
    # Delete old demo sessions
    await db.user_sessions.delete_many({"user_id": demo_user_id})
    
    session_obj = UserSession(
        session_token=session_token,
        user_id=demo_user_id,
        expires_at=expires_at
    )
    
    await db.user_sessions.insert_one(session_obj.model_dump())
    
    # Set cookie
    response.set_cookie(
        key="session_token",
        value=session_token,
        httponly=True,
        secure=True,
        samesite="none",
        max_age=7*24*60*60,
        path="/"
    )
    
    return {"success": True, "message": "Demo session created", "redirect": "/dashboard"}

@api_router.post("/webhook/stripe")
async def stripe_webhook(request: Request):
    """Handle Stripe webhooks"""
    try:
        body = await request.body()
        signature = request.headers.get("Stripe-Signature")
        
        host_url = str(request.base_url)
        webhook_url = f"{host_url}api/webhook/stripe"
        stripe_checkout = StripeCheckout(api_key=STRIPE_API_KEY, webhook_url=webhook_url)
        
        webhook_response = await stripe_checkout.handle_webhook(body, signature)
        
        # Process webhook
        if webhook_response.payment_status == "paid":
            await db.payment_transactions.update_one(
                {"session_id": webhook_response.session_id},
                {"$set": {"payment_status": "paid"}}
            )
        
        return {"success": True}
        
    except Exception as e:
        logging.error(f"Webhook error: {e}")
        return {"success": False}

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
