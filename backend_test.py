#!/usr/bin/env python3
import requests
import sys
import json
from datetime import datetime, date, time, timedelta
from typing import Dict, Any

class LionsStyleAPITester:
    def __init__(self, base_url="https://lions-barbershop.preview.emergentagent.com/api"):
        self.base_url = base_url
        self.tests_run = 0
        self.tests_passed = 0
        self.barberos = []
        self.servicios = []
        self.citas = []

    def run_test(self, name: str, method: str, endpoint: str, expected_status: int, data: Dict[Any, Any] = None) -> tuple:
        """Run a single API test"""
        url = f"{self.base_url}/{endpoint}"
        headers = {'Content-Type': 'application/json'}

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=10)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, timeout=10)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=headers, timeout=10)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    response_data = response.json()
                    return True, response_data
                except:
                    return True, {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                try:
                    error_detail = response.json()
                    print(f"   Error: {error_detail}")
                except:
                    print(f"   Error: {response.text}")
                return False, {}

        except requests.exceptions.Timeout:
            print(f"❌ Failed - Request timeout")
            return False, {}
        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_root_endpoint(self):
        """Test root API endpoint"""
        success, response = self.run_test(
            "Root API Endpoint",
            "GET",
            "",
            200
        )
        return success

    def test_get_barberos(self):
        """Test getting all barberos"""
        success, response = self.run_test(
            "Get All Barberos",
            "GET",
            "barberos",
            200
        )
        if success and isinstance(response, list):
            self.barberos = response
            print(f"   Found {len(self.barberos)} barberos")
            if len(self.barberos) >= 5:
                print("✅ Expected 5+ barberos found")
            else:
                print(f"⚠️  Expected 5+ barberos, found {len(self.barberos)}")
        return success

    def test_get_servicios(self):
        """Test getting all servicios"""
        success, response = self.run_test(
            "Get All Servicios",
            "GET",
            "servicios",
            200
        )
        if success and isinstance(response, list):
            self.servicios = response
            print(f"   Found {len(self.servicios)} servicios")
            if len(self.servicios) >= 5:
                print("✅ Expected 5+ servicios found")
            else:
                print(f"⚠️  Expected 5+ servicios, found {len(self.servicios)}")
        return success

    def test_get_citas(self):
        """Test getting all citas"""
        success, response = self.run_test(
            "Get All Citas",
            "GET",
            "citas",
            200
        )
        if success and isinstance(response, list):
            self.citas = response
            print(f"   Found {len(self.citas)} citas")
            # Look for Juan Pérez appointment
            juan_cita = None
            for cita in self.citas:
                if cita.get('cliente', {}).get('nombre') == 'Juan Pérez':
                    juan_cita = cita
                    break
            
            if juan_cita:
                print("✅ Found Juan Pérez appointment as expected")
                print(f"   Details: {juan_cita['cliente']['nombre']}, {juan_cita['barbero']['nombre']}, {juan_cita['fecha']}, {juan_cita['hora_inicio']}")
            else:
                print("⚠️  Juan Pérez appointment not found")
        return success

    def test_disponibilidad(self):
        """Test availability endpoint"""
        if not self.barberos:
            print("❌ Cannot test availability - no barberos loaded")
            return False
        
        # Test with first barbero and tomorrow's date
        barbero_id = self.barberos[0]['id']
        tomorrow = (datetime.now() + timedelta(days=1)).strftime('%Y-%m-%d')
        
        success, response = self.run_test(
            f"Get Availability for {self.barberos[0]['nombre']}",
            "GET",
            f"disponibilidad/{barbero_id}/{tomorrow}",
            200
        )
        
        if success and 'slots' in response:
            slots = response['slots']
            available_slots = [slot for slot in slots if slot.get('disponible', False)]
            print(f"   Found {len(available_slots)} available slots out of {len(slots)} total")
            if len(slots) >= 8:  # 9am-7pm should have 10 slots
                print("✅ Expected number of time slots found")
            else:
                print(f"⚠️  Expected 8+ time slots, found {len(slots)}")
        
        return success

    def test_create_cita(self):
        """Test creating a new appointment"""
        if not self.barberos or not self.servicios:
            print("❌ Cannot test cita creation - missing barberos or servicios")
            return False
        
        # Find Adrian Demera barbero
        adrian_barbero = None
        for barbero in self.barberos:
            if "Adrian" in barbero.get('nombre', '') and "Demera" in barbero.get('nombre', ''):
                adrian_barbero = barbero
                break
        
        if not adrian_barbero:
            print("⚠️  Adrian Demera barbero not found, using first barbero")
            adrian_barbero = self.barberos[0]
        
        # Find "Arreglo de Barba" service
        barba_servicio = None
        for servicio in self.servicios:
            if "Arreglo de Barba" in servicio.get('nombre', ''):
                barba_servicio = servicio
                break
        
        if not barba_servicio:
            print("⚠️  'Arreglo de Barba' service not found, using first service")
            barba_servicio = self.servicios[0]
        
        # Create appointment for tomorrow at 2 PM
        tomorrow = (datetime.now() + timedelta(days=1)).strftime('%Y-%m-%d')
        
        cita_data = {
            "cliente": {
                "nombre": "María García",
                "telefono": "+52-555-9999",
                "email": "maria.garcia@email.com"
            },
            "barbero_id": adrian_barbero['id'],
            "servicio_id": barba_servicio['id'],
            "fecha": tomorrow,
            "hora_inicio": "14:00:00",
            "notas": "Cita de prueba para testing"
        }
        
        success, response = self.run_test(
            "Create New Appointment (María García)",
            "POST",
            "citas",
            200,  # FastAPI returns 200 for successful creation
            cita_data
        )
        
        if success and 'id' in response:
            print(f"✅ Appointment created successfully with ID: {response['id']}")
            print(f"   Cliente: {response['cliente']['nombre']}")
            print(f"   Barbero: {response['barbero']['nombre']}")
            print(f"   Servicio: {response['servicio']['nombre']}")
            print(f"   Fecha: {response['fecha']} at {response['hora_inicio']}")
            return True, response['id']
        
        return success, None

    def test_update_cita_status(self, cita_id: str):
        """Test updating appointment status"""
        if not cita_id:
            print("❌ Cannot test status update - no cita ID provided")
            return False
        
        # Test updating to confirmada
        success, response = self.run_test(
            "Update Appointment Status to Confirmada",
            "PUT",
            f"citas/{cita_id}/status",
            200,
            {"status": "confirmada"}
        )
        
        if success and response.get('status') == 'confirmada':
            print("✅ Status updated to confirmada successfully")
            
            # Test updating to completada
            success2, response2 = self.run_test(
                "Update Appointment Status to Completada",
                "PUT",
                f"citas/{cita_id}/status",
                200,
                {"status": "completada"}
            )
            
            if success2 and response2.get('status') == 'completada':
                print("✅ Status updated to completada successfully")
                return True
        
        return success

    def test_get_citas_by_barbero(self):
        """Test getting appointments by barbero"""
        if not self.barberos:
            print("❌ Cannot test citas by barbero - no barberos loaded")
            return False
        
        barbero_id = self.barberos[0]['id']
        success, response = self.run_test(
            f"Get Appointments for {self.barberos[0]['nombre']}",
            "GET",
            f"citas/barbero/{barbero_id}",
            200
        )
        
        if success and isinstance(response, list):
            print(f"   Found {len(response)} appointments for this barbero")
        
        return success

def main():
    print("🦁 LIONS STYLE BARBERSHOP - API TESTING")
    print("=" * 50)
    
    tester = LionsStyleAPITester()
    
    # Test sequence
    print("\n📋 TESTING BACKEND APIs...")
    
    # 1. Test root endpoint
    tester.test_root_endpoint()
    
    # 2. Test barberos endpoint
    tester.test_get_barberos()
    
    # 3. Test servicios endpoint  
    tester.test_get_servicios()
    
    # 4. Test existing citas
    tester.test_get_citas()
    
    # 5. Test availability
    tester.test_disponibilidad()
    
    # 6. Test creating new appointment
    success, cita_id = tester.test_create_cita()
    
    # 7. Test updating appointment status
    if cita_id:
        tester.test_update_cita_status(cita_id)
    
    # 8. Test getting appointments by barbero
    tester.test_get_citas_by_barbero()
    
    # Print final results
    print(f"\n📊 FINAL RESULTS:")
    print(f"Tests passed: {tester.tests_passed}/{tester.tests_run}")
    
    if tester.tests_passed == tester.tests_run:
        print("🎉 ALL TESTS PASSED! Backend APIs are working correctly.")
        return 0
    else:
        failed = tester.tests_run - tester.tests_passed
        print(f"❌ {failed} tests failed. Please check the issues above.")
        return 1

if __name__ == "__main__":
    sys.exit(main())