"""
Backend Tests for Ship Selection and Demo Auth
- Tests demo login endpoint
- Tests ship update endpoint
- Tests game stats endpoint
"""
import pytest
import requests
import os

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', '').rstrip('/')

class TestDemoAuth:
    """Test demo authentication endpoint"""
    
    def test_demo_login_creates_session(self):
        """Test that /api/auth/demo creates session and returns success"""
        session = requests.Session()
        response = session.post(f"{BASE_URL}/api/auth/demo")
        
        assert response.status_code == 200, f"Expected 200, got {response.status_code}: {response.text}"
        
        data = response.json()
        assert data.get("success") == True, "Expected success=True in response"
        assert "message" in data, "Expected message in response"
        assert data.get("redirect") == "/dashboard", "Expected redirect to /dashboard"
        
        # Check cookie was set
        assert "session_token" in session.cookies, "Expected session_token cookie to be set"
        print(f"Demo login successful: {data}")


class TestGameStatsWithAuth:
    """Test game stats endpoint with authentication"""
    
    @pytest.fixture
    def auth_session(self):
        """Create authenticated session via demo login"""
        session = requests.Session()
        response = session.post(f"{BASE_URL}/api/auth/demo")
        if response.status_code != 200:
            pytest.skip("Demo login failed - skipping authenticated tests")
        return session
    
    def test_game_stats_returns_user_data(self, auth_session):
        """Test that /api/game/stats returns user and stats"""
        response = auth_session.get(f"{BASE_URL}/api/game/stats")
        
        assert response.status_code == 200, f"Expected 200, got {response.status_code}: {response.text}"
        
        data = response.json()
        assert "user" in data, "Expected user in response"
        assert "stats" in data, "Expected stats in response"
        
        user = data["user"]
        assert "user_id" in user, "Expected user_id in user"
        assert "balance" in user, "Expected balance in user"
        assert "ship" in user, "Expected ship in user"
        
        # Validate default ship structure
        ship = user.get("ship", {})
        assert "id" in ship, "Expected id in ship"
        assert "name" in ship, "Expected name in ship"
        assert "image" in ship, "Expected image in ship"
        assert "stats" in ship, "Expected stats in ship"
        
        print(f"Game stats returned successfully with ship: {ship.get('name')}")


class TestShipUpdate:
    """Test ship update endpoint"""
    
    @pytest.fixture
    def auth_session(self):
        """Create authenticated session via demo login"""
        session = requests.Session()
        response = session.post(f"{BASE_URL}/api/auth/demo")
        if response.status_code != 200:
            pytest.skip("Demo login failed - skipping authenticated tests")
        return session
    
    def test_ship_update_cruiser(self, auth_session):
        """Test updating ship to Phoenix Cruiser"""
        ship_data = {
            "ship": {
                "id": "cruiser",
                "name": "PHOENIX CRUISER",
                "image": "/ship1.gif",
                "stats": {"speed": 3, "shields": 4, "firepower": 3, "sensors": 4}
            }
        }
        
        response = auth_session.post(f"{BASE_URL}/api/game/ship/update", json=ship_data)
        
        assert response.status_code == 200, f"Expected 200, got {response.status_code}: {response.text}"
        
        data = response.json()
        assert data.get("success") == True, "Expected success=True"
        assert "ship" in data, "Expected ship in response"
        assert data["ship"]["id"] == "cruiser", "Expected ship id to be cruiser"
        
        # Verify persistence via GET
        stats_response = auth_session.get(f"{BASE_URL}/api/game/stats")
        assert stats_response.status_code == 200
        
        stats_data = stats_response.json()
        saved_ship = stats_data["user"].get("ship", {})
        assert saved_ship.get("id") == "cruiser", "Ship was not persisted correctly"
        print("Phoenix Cruiser ship update verified")
    
    def test_ship_update_battleship(self, auth_session):
        """Test updating ship to Iron Vanguard"""
        ship_data = {
            "ship": {
                "id": "battleship",
                "name": "IRON VANGUARD",
                "image": "/ship2.gif",
                "stats": {"speed": 2, "shields": 5, "firepower": 5, "sensors": 3}
            }
        }
        
        response = auth_session.post(f"{BASE_URL}/api/game/ship/update", json=ship_data)
        
        assert response.status_code == 200, f"Expected 200, got {response.status_code}: {response.text}"
        
        data = response.json()
        assert data.get("success") == True, "Expected success=True"
        assert data["ship"]["id"] == "battleship", "Expected ship id to be battleship"
        
        # Verify persistence via GET
        stats_response = auth_session.get(f"{BASE_URL}/api/game/stats")
        assert stats_response.status_code == 200
        
        stats_data = stats_response.json()
        saved_ship = stats_data["user"].get("ship", {})
        assert saved_ship.get("id") == "battleship", "Ship was not persisted correctly"
        print("Iron Vanguard ship update verified")


class TestUnauthenticatedAccess:
    """Test that endpoints require authentication"""
    
    def test_game_stats_requires_auth(self):
        """Test that /api/game/stats returns 401 without auth"""
        response = requests.get(f"{BASE_URL}/api/game/stats")
        assert response.status_code == 401, f"Expected 401, got {response.status_code}"
    
    def test_ship_update_requires_auth(self):
        """Test that /api/game/ship/update returns 401 without auth"""
        ship_data = {"ship": {"id": "cruiser"}}
        response = requests.post(f"{BASE_URL}/api/game/ship/update", json=ship_data)
        assert response.status_code == 401, f"Expected 401, got {response.status_code}"


if __name__ == "__main__":
    pytest.main([__file__, "-v"])
