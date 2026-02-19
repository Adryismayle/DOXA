#!/usr/bin/env python3
"""
Doxa Adventure Game Backend API Test Suite
Tests all backend endpoints for the space mining game
"""

import requests
import sys
import json
from datetime import datetime

class DoxaGameAPITester:
    def __init__(self, base_url="https://doxa-energy-quest.preview.emergentagent.com/api"):
        self.base_url = base_url
        self.session_token = "test_session_1771473879289"  # From MongoDB setup
        self.user_id = "test-user-1771473879289"
        self.tests_run = 0
        self.tests_passed = 0
        self.failed_tests = []

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.base_url}/{endpoint}"
        test_headers = {'Content-Type': 'application/json'}
        
        # Add authorization header
        if self.session_token:
            test_headers['Authorization'] = f'Bearer {self.session_token}'
        
        # Add any additional headers
        if headers:
            test_headers.update(headers)

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=test_headers, timeout=10)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=test_headers, timeout=10)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=test_headers, timeout=10)
            elif method == 'DELETE':
                response = requests.delete(url, headers=test_headers, timeout=10)

            success = response.status_code == expected_status
            
            if success:
                self.tests_passed += 1
                print(f"✅ PASSED - Status: {response.status_code}")
                try:
                    response_data = response.json()
                    print(f"   Response: {json.dumps(response_data, indent=2)[:200]}...")
                except:
                    print(f"   Response: {response.text[:200]}...")
            else:
                print(f"❌ FAILED - Expected {expected_status}, got {response.status_code}")
                print(f"   Response: {response.text[:300]}...")
                self.failed_tests.append(f"{name}: Expected {expected_status}, got {response.status_code}")

            return success, response.json() if response.content else {}

        except requests.exceptions.RequestException as e:
            print(f"❌ FAILED - Network Error: {str(e)}")
            self.failed_tests.append(f"{name}: Network Error - {str(e)}")
            return False, {}
        except Exception as e:
            print(f"❌ FAILED - Error: {str(e)}")
            self.failed_tests.append(f"{name}: Error - {str(e)}")
            return False, {}

    def test_auth_endpoints(self):
        """Test authentication endpoints"""
        print("\n" + "="*50)
        print("TESTING AUTHENTICATION ENDPOINTS")
        print("="*50)
        
        # Test get current user
        success, response = self.run_test(
            "Get Current User (/auth/me)",
            "GET",
            "auth/me",
            200
        )
        
        if success:
            print(f"   User ID: {response.get('user_id')}")
            print(f"   Email: {response.get('email')}")
            print(f"   Balance: {response.get('balance')}")
        
        return success

    def test_game_endpoints(self):
        """Test game-related endpoints"""
        print("\n" + "="*50)
        print("TESTING GAME ENDPOINTS")
        print("="*50)
        
        # Test game stats
        success1, stats_response = self.run_test(
            "Get Game Stats (/game/stats)",
            "GET",
            "game/stats",
            200
        )
        
        # Test minigame score submission
        success2, score_response = self.run_test(
            "Submit Minigame Score (/game/minigame/score)",
            "POST",
            "game/minigame/score",
            200,
            data={"game_type": "space_shooter", "score": 850}
        )
        
        if success2:
            print(f"   Energy earned: {score_response.get('energy_earned')}")
        
        # Test territory claiming
        success3, territory_response = self.run_test(
            "Claim Territory (/game/territory/claim)",
            "POST",
            "game/territory/claim",
            200,
            data={"territory_id": "alpha_centauri"}
        )
        
        # Test miner purchase - Basic Miner
        success4, miner_response = self.run_test(
            "Purchase Basic Miner (/game/miner/purchase)",
            "POST",
            "game/miner/purchase",
            200,
            data={"miner_type": "basic"}
        )
        
        if success4:
            print(f"   Miner purchased: {miner_response.get('miner')}")
        
        return all([success1, success2, success3, success4])

    def test_ad_rewards(self):
        """Test ad reward system"""
        print("\n" + "="*50)
        print("TESTING AD REWARD SYSTEM")
        print("="*50)
        
        success, response = self.run_test(
            "Claim Ad Reward (/ads/reward)",
            "POST",
            "ads/reward",
            200,
            data={
                "reward_amount": 50,
                "reward_type": "coins",
                "ad_unit_id": "demo-ad-unit"
            }
        )
        
        if success:
            print(f"   New balance: {response.get('new_balance')}")
        
        return success

    def test_payment_endpoints(self):
        """Test payment-related endpoints"""
        print("\n" + "="*50)
        print("TESTING PAYMENT ENDPOINTS")
        print("="*50)
        
        # Test checkout creation
        success1, checkout_response = self.run_test(
            "Create Checkout Session (/payments/checkout)",
            "POST",
            "payments/checkout",
            200,
            data={
                "package_id": "season_pass_premium",
                "origin_url": "https://doxa-energy-quest.preview.emergentagent.com"
            }
        )
        
        session_id = None
        if success1:
            session_id = checkout_response.get('session_id')
            print(f"   Checkout URL: {checkout_response.get('checkout_url')}")
            print(f"   Session ID: {session_id}")
        
        # Test payment status check (will be pending since no actual payment)
        success2 = True
        if session_id:
            success2, status_response = self.run_test(
                "Check Payment Status (/payments/status)",
                "GET",
                f"payments/status/{session_id}",
                200
            )
            
            if success2:
                print(f"   Payment status: {status_response.get('status')}")
        
        return success1 and success2

    def test_error_cases(self):
        """Test error handling"""
        print("\n" + "="*50)
        print("TESTING ERROR HANDLING")
        print("="*50)
        
        # Test insufficient coins for territory
        success1, _ = self.run_test(
            "Territory Claim - Insufficient Coins",
            "POST",
            "game/territory/claim",
            400,  # Should fail with 400
            data={"territory_id": "expensive_territory_99999"}
        )
        
        # Test invalid miner type
        success2, _ = self.run_test(
            "Invalid Miner Purchase",
            "POST",
            "game/miner/purchase",
            400,  # Should fail with 400
            data={"miner_type": "invalid_miner"}
        )
        
        # Test unauthorized access (without token)
        old_token = self.session_token
        self.session_token = None
        success3, _ = self.run_test(
            "Unauthorized Access",
            "GET",
            "auth/me",
            401  # Should fail with 401
        )
        self.session_token = old_token
        
        return success1 and success2 and success3

    def run_all_tests(self):
        """Run all test suites"""
        print("🚀 STARTING DOXA ADVENTURE GAME API TESTS")
        print(f"🎯 Testing against: {self.base_url}")
        print(f"🔑 Using session token: {self.session_token[:20]}...")
        
        # Run test suites
        auth_success = self.test_auth_endpoints()
        game_success = self.test_game_endpoints()
        ad_success = self.test_ad_rewards()
        payment_success = self.test_payment_endpoints()
        error_success = self.test_error_cases()
        
        # Print final results
        print("\n" + "="*60)
        print("🏁 FINAL TEST RESULTS")
        print("="*60)
        print(f"📊 Tests passed: {self.tests_passed}/{self.tests_run}")
        print(f"✅ Success rate: {(self.tests_passed/self.tests_run)*100:.1f}%")
        
        if self.failed_tests:
            print(f"\n❌ FAILED TESTS ({len(self.failed_tests)}):")
            for i, failure in enumerate(self.failed_tests, 1):
                print(f"   {i}. {failure}")
        else:
            print("\n🎉 ALL TESTS PASSED!")
        
        # Test suite results
        print(f"\n📋 TEST SUITE RESULTS:")
        print(f"   🔐 Authentication: {'✅ PASS' if auth_success else '❌ FAIL'}")
        print(f"   🎮 Game Endpoints: {'✅ PASS' if game_success else '❌ FAIL'}")
        print(f"   📺 Ad Rewards: {'✅ PASS' if ad_success else '❌ FAIL'}")
        print(f"   💳 Payments: {'✅ PASS' if payment_success else '❌ FAIL'}")
        print(f"   ⚠️  Error Handling: {'✅ PASS' if error_success else '❌ FAIL'}")
        
        return self.tests_passed == self.tests_run

def main():
    """Main test runner"""
    tester = DoxaGameAPITester()
    
    try:
        success = tester.run_all_tests()
        return 0 if success else 1
    except KeyboardInterrupt:
        print("\n\n⏹️  Tests interrupted by user")
        return 1
    except Exception as e:
        print(f"\n\n💥 Unexpected error: {e}")
        return 1

if __name__ == "__main__":
    sys.exit(main())