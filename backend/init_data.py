#!/usr/bin/env python3
"""
Script para inicializar datos de la barbería Lions Style
"""
import asyncio
import sys
import os
from pathlib import Path

# Agregar el directorio del backend al path
sys.path.append(str(Path(__file__).parent))

from motor.motor_asyncio import AsyncIOMotorClient
from dotenv import load_dotenv

# Cargar variables de entorno
ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

async def inicializar_datos():
    # Conectar a MongoDB
    mongo_url = os.environ['MONGO_URL']
    client = AsyncIOMotorClient(mongo_url)
    db = client[os.environ['DB_NAME']]
    
    print("🚀 Inicializando datos de Lions Style...")
    
    # Barberos de ejemplo
    barberos = [
        {
            "id": "barbero-1",
            "nombre": "Angel Tamayo",
            "especialidades": ["Cortes clásicos", "Barba", "Degradado", "Tratamientos"],
            "experiencia_anos": 10,
            "telefono": "+52-555-0001",
            "email": "angel@lionsstyle.com",
            "descripcion": "Especialista en cortes clásicos y modernos con más de 10 años de experiencia. Experto en técnicas de fade y tratamientos perfectos para hombre y mujer contemporáneos.",
            "activo": True
        },
        {
            "id": "barbero-2", 
            "nombre": "Adrian Demera",
            "especialidades": ["Barba", "Afeitado", "Styling"],
            "experiencia_anos": 8,
            "telefono": "+52-555-0002",
            "email": "adrian@lionsstyle.com",
            "descripcion": "Maestro en el arte del afeitado y cuidado de barba. Experto en técnicas clásicas y resultados excepcionales.",
            "activo": True
        },
        {
            "id": "barbero-3",
            "nombre": "Eder Rodriguez", 
            "especialidades": ["Cortes modernos", "Styling", "Tratamientos"],
            "experiencia_anos": 7,
            "telefono": "+52-555-0003",
            "email": "eder@lionsstyle.com",
            "descripcion": "Innovador en técnicas modernas y styling creativo. Especialista en cortes vanguardistas y tratamientos de color sin descansar que buscan destacar.",
            "activo": True
        },
        {
            "id": "barbero-4",
            "nombre": "Khaled Bentaha",
            "especialidades": ["Haircut", "Barba"],
            "experiencia_anos": 6,
            "telefono": "+52-555-0004",
            "email": "khaled@lionsstyle.com", 
            "descripcion": "Hábil barbero con técnicas internacionales y estilo único.",
            "activo": True
        },
        {
            "id": "barbero-5",
            "nombre": "Diana Pérez",
            "especialidades": ["Estudiante de Estilismo"],
            "experiencia_anos": 2,
            "telefono": "+52-555-0005",
            "email": "diana@lionsstyle.com",
            "descripcion": "Talentosa estudiante de estilismo con enfoque fresco y moderno.",
            "activo": True
        }
    ]
    
    # Servicios disponibles
    servicios = [
        {
            "id": "servicio-1",
            "nombre": "Corte de cabello hombre",
            "descripcion": "Corte de cabello clásico o moderno para hombre",
            "precio": 25.0,
            "duracion_minutos": 60,
            "activo": True
        },
        {
            "id": "servicio-2", 
            "nombre": "Corte garçon menor 12 años",
            "descripcion": "Corte especial para niños menores de 12 años",
            "precio": 25.0,
            "duracion_minutos": 60,
            "activo": True
        },
        {
            "id": "servicio-3",
            "nombre": "Corte de cabello dama", 
            "descripcion": "Corte profesional para mujer",
            "precio": 40.0,
            "duracion_minutos": 60,
            "activo": True
        },
        {
            "id": "servicio-4",
            "nombre": "Arreglo de Barba",
            "descripcion": "Perfilado y cuidado profesional de barba",
            "precio": 15.0,
            "duracion_minutos": 30,
            "activo": True
        },
        {
            "id": "servicio-5",
            "nombre": "Combo Corte + Barba",
            "descripcion": "Servicio completo de corte de cabello y arreglo de barba",
            "precio": 35.0,
            "duracion_minutos": 90,
            "activo": True
        }
    ]
    
    # Insertar barberos (solo si no existen)
    for barbero in barberos:
        existe = await db.barberos.find_one({"id": barbero["id"]})
        if not existe:
            await db.barberos.insert_one(barbero)
            print(f"✅ Barbero creado: {barbero['nombre']}")
        else:
            print(f"⏭️  Barbero ya existe: {barbero['nombre']}")
    
    # Insertar servicios (solo si no existen)
    for servicio in servicios:
        existe = await db.servicios.find_one({"id": servicio["id"]})
        if not existe:
            await db.servicios.insert_one(servicio)
            print(f"✅ Servicio creado: {servicio['nombre']}")
        else:
            print(f"⏭️  Servicio ya existe: {servicio['nombre']}")
    
    print("🎉 Datos inicializados correctamente!")
    client.close()

if __name__ == "__main__":
    asyncio.run(inicializar_datos())