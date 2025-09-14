from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, EmailStr
from typing import List, Optional
import uuid
from datetime import datetime, date, time, timedelta
from enum import Enum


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

# Enums
class CitaStatus(str, Enum):
    pendiente = "pendiente"
    confirmada = "confirmada"
    cancelada = "cancelada"
    completada = "completada"

class DiaSemana(str, Enum):
    lunes = "lunes"
    martes = "martes"
    miercoles = "miercoles"
    jueves = "jueves"
    viernes = "viernes"
    sabado = "sabado"
    domingo = "domingo"

# Modelos de Datos
class Barbero(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    nombre: str
    especialidades: List[str]
    experiencia_anos: int
    telefono: str
    email: Optional[EmailStr] = None
    descripcion: Optional[str] = None
    activo: bool = True
    created_at: datetime = Field(default_factory=datetime.utcnow)
    
    def dict(self, **kwargs):
        d = super().dict(**kwargs)
        # Convertir datetime to string para MongoDB
        if isinstance(d.get('created_at'), datetime):
            d['created_at'] = d['created_at'].isoformat()
        return d

class BarberoCreate(BaseModel):
    nombre: str
    especialidades: List[str]
    experiencia_anos: int
    telefono: str
    email: Optional[EmailStr] = None
    descripcion: Optional[str] = None

class Servicio(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    nombre: str
    descripcion: str
    precio: float
    duracion_minutos: int = 60
    activo: bool = True
    created_at: datetime = Field(default_factory=datetime.utcnow)
    
    def dict(self, **kwargs):
        d = super().dict(**kwargs)
        # Convertir datetime to string para MongoDB
        if isinstance(d.get('created_at'), datetime):
            d['created_at'] = d['created_at'].isoformat()
        return d

class ServicioCreate(BaseModel):
    nombre: str
    descripcion: str
    precio: float
    duracion_minutos: int = 60

class Cliente(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    nombre: str
    telefono: str
    email: Optional[EmailStr] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    
    def dict(self, **kwargs):
        d = super().dict(**kwargs)
        # Convertir datetime to string para MongoDB
        if isinstance(d.get('created_at'), datetime):
            d['created_at'] = d['created_at'].isoformat()
        return d

class ClienteCreate(BaseModel):
    nombre: str
    telefono: str
    email: Optional[EmailStr] = None

class Cita(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    cliente_id: str
    barbero_id: str
    servicio_id: str
    fecha: date
    hora_inicio: time
    hora_fin: time
    status: CitaStatus = CitaStatus.pendiente
    notas: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    
    def dict(self, **kwargs):
        d = super().dict(**kwargs)
        # Convertir date y time to strings para MongoDB
        if isinstance(d.get('fecha'), date):
            d['fecha'] = d['fecha'].isoformat()
        if isinstance(d.get('hora_inicio'), time):
            d['hora_inicio'] = d['hora_inicio'].isoformat()
        if isinstance(d.get('hora_fin'), time):
            d['hora_fin'] = d['hora_fin'].isoformat()
        return d

class CitaCreate(BaseModel):
    cliente: ClienteCreate
    barbero_id: str
    servicio_id: str
    fecha: date
    hora_inicio: time
    notas: Optional[str] = None

class CitaResponse(BaseModel):
    id: str
    cliente: Cliente
    barbero: Barbero
    servicio: Servicio
    fecha: date
    hora_inicio: time
    hora_fin: time
    status: CitaStatus
    notas: Optional[str] = None
    created_at: datetime
    updated_at: datetime

class CitaStatusUpdate(BaseModel):
    status: CitaStatus

class DisponibilidadSlot(BaseModel):
    hora_inicio: time
    hora_fin: time
    disponible: bool

class DisponibilidadResponse(BaseModel):
    fecha: date
    slots: List[DisponibilidadSlot]

# Add your routes to the router instead of directly to app
@api_router.get("/")
async def root():
    return {"message": "Lions Style Barberia API"}

# =================== BARBEROS ===================
@api_router.post("/barberos", response_model=Barbero)
async def crear_barbero(barbero: BarberoCreate):
    barbero_dict = barbero.dict()
    barbero_obj = Barbero(**barbero_dict)
    await db.barberos.insert_one(barbero_obj.dict())
    return barbero_obj

@api_router.get("/barberos", response_model=List[Barbero])
async def obtener_barberos():
    barberos = await db.barberos.find({"activo": True}).to_list(1000)
    return [Barbero(**barbero) for barbero in barberos]

@api_router.get("/barberos/{barbero_id}", response_model=Barbero)
async def obtener_barbero(barbero_id: str):
    barbero = await db.barberos.find_one({"id": barbero_id})
    if not barbero:
        raise HTTPException(status_code=404, detail="Barbero no encontrado")
    return Barbero(**barbero)

# =================== SERVICIOS ===================
@api_router.post("/servicios", response_model=Servicio)
async def crear_servicio(servicio: ServicioCreate):
    servicio_dict = servicio.dict()
    servicio_obj = Servicio(**servicio_dict)
    await db.servicios.insert_one(servicio_obj.dict())
    return servicio_obj

@api_router.get("/servicios", response_model=List[Servicio])
async def obtener_servicios():
    servicios = await db.servicios.find({"activo": True}).to_list(1000)
    return [Servicio(**servicio) for servicio in servicios]

# =================== CITAS ===================
@api_router.post("/citas", response_model=CitaResponse)
async def crear_cita(cita_data: CitaCreate):
    # Verificar que el barbero existe
    barbero = await db.barberos.find_one({"id": cita_data.barbero_id})
    if not barbero:
        raise HTTPException(status_code=404, detail="Barbero no encontrado")
    
    # Verificar que el servicio existe
    servicio = await db.servicios.find_one({"id": cita_data.servicio_id})
    if not servicio:
        raise HTTPException(status_code=404, detail="Servicio no encontrado")
    
    # Verificar disponibilidad
    hora_fin = (datetime.combine(cita_data.fecha, cita_data.hora_inicio) + 
                timedelta(minutes=servicio["duracion_minutos"])).time()
    
    # Verificar si ya hay una cita en ese horario para ese barbero
    cita_existente = await db.citas.find_one({
        "barbero_id": cita_data.barbero_id,
        "fecha": cita_data.fecha.isoformat(),
        "status": {"$in": ["pendiente", "confirmada"]},
        "$or": [
            {"hora_inicio": {"$lt": hora_fin.isoformat()}, "hora_fin": {"$gt": cita_data.hora_inicio.isoformat()}},
        ]
    })
    
    if cita_existente:
        raise HTTPException(status_code=400, detail="Horario no disponible")
    
    # Crear o encontrar cliente
    cliente_data = cita_data.cliente.dict()
    cliente_existente = await db.clientes.find_one({"telefono": cliente_data["telefono"]})
    
    if cliente_existente:
        cliente_obj = Cliente(**cliente_existente)
    else:
        cliente_obj = Cliente(**cliente_data)
        await db.clientes.insert_one(cliente_obj.dict())
    
    # Crear la cita
    cita_obj = Cita(
        cliente_id=cliente_obj.id,
        barbero_id=cita_data.barbero_id,
        servicio_id=cita_data.servicio_id,
        fecha=cita_data.fecha,
        hora_inicio=cita_data.hora_inicio,
        hora_fin=hora_fin,
        notas=cita_data.notas
    )
    
    await db.citas.insert_one(cita_obj.dict())
    
    # Retornar respuesta completa
    barbero_obj = Barbero(**barbero)
    servicio_obj = Servicio(**servicio)
    
    return CitaResponse(
        id=cita_obj.id,
        cliente=cliente_obj,
        barbero=barbero_obj,
        servicio=servicio_obj,
        fecha=cita_obj.fecha,
        hora_inicio=cita_obj.hora_inicio,
        hora_fin=cita_obj.hora_fin,
        status=cita_obj.status,
        notas=cita_obj.notas,
        created_at=cita_obj.created_at,
        updated_at=cita_obj.updated_at
    )

@api_router.get("/citas", response_model=List[CitaResponse])
async def obtener_citas():
    citas = await db.citas.find().to_list(1000)
    citas_response = []
    
    for cita in citas:
        # Obtener datos relacionados
        cliente = await db.clientes.find_one({"id": cita["cliente_id"]})
        barbero = await db.barberos.find_one({"id": cita["barbero_id"]})
        servicio = await db.servicios.find_one({"id": cita["servicio_id"]})
        
        if cliente and barbero and servicio:
            citas_response.append(CitaResponse(
                id=cita["id"],
                cliente=Cliente(**cliente),
                barbero=Barbero(**barbero),
                servicio=Servicio(**servicio),
                fecha=datetime.fromisoformat(cita["fecha"]).date(),
                hora_inicio=time.fromisoformat(cita["hora_inicio"]),
                hora_fin=time.fromisoformat(cita["hora_fin"]),
                status=CitaStatus(cita["status"]),
                notas=cita.get("notas"),
                created_at=cita["created_at"],
                updated_at=cita["updated_at"]
            ))
    
    return citas_response

@api_router.get("/citas/barbero/{barbero_id}", response_model=List[CitaResponse])
async def obtener_citas_barbero(barbero_id: str):
    citas = await db.citas.find({"barbero_id": barbero_id}).to_list(1000)
    citas_response = []
    
    for cita in citas:
        cliente = await db.clientes.find_one({"id": cita["cliente_id"]})
        barbero = await db.barberos.find_one({"id": cita["barbero_id"]})
        servicio = await db.servicios.find_one({"id": cita["servicio_id"]})
        
        if cliente and barbero and servicio:
            citas_response.append(CitaResponse(
                id=cita["id"],
                cliente=Cliente(**cliente),
                barbero=Barbero(**barbero),
                servicio=Servicio(**servicio),
                fecha=datetime.fromisoformat(cita["fecha"]).date(),
                hora_inicio=time.fromisoformat(cita["hora_inicio"]),
                hora_fin=time.fromisoformat(cita["hora_fin"]),
                status=CitaStatus(cita["status"]),
                notas=cita.get("notas"),
                created_at=cita["created_at"],
                updated_at=cita["updated_at"]
            ))
    
    return citas_response

@api_router.put("/citas/{cita_id}/status", response_model=CitaResponse)
async def actualizar_status_cita(cita_id: str, status_update: CitaStatusUpdate):
    # Buscar la cita
    cita = await db.citas.find_one({"id": cita_id})
    if not cita:
        raise HTTPException(status_code=404, detail="Cita no encontrada")
    
    # Actualizar status
    await db.citas.update_one(
        {"id": cita_id},
        {"$set": {"status": status_update.status.value, "updated_at": datetime.utcnow()}}
    )
    
    # Obtener cita actualizada con datos relacionados
    cita_actualizada = await db.citas.find_one({"id": cita_id})
    cliente = await db.clientes.find_one({"id": cita_actualizada["cliente_id"]})
    barbero = await db.barberos.find_one({"id": cita_actualizada["barbero_id"]})
    servicio = await db.servicios.find_one({"id": cita_actualizada["servicio_id"]})
    
    return CitaResponse(
        id=cita_actualizada["id"],
        cliente=Cliente(**cliente),
        barbero=Barbero(**barbero),
        servicio=Servicio(**servicio),
        fecha=datetime.fromisoformat(cita_actualizada["fecha"]).date(),
        hora_inicio=time.fromisoformat(cita_actualizada["hora_inicio"]),
        hora_fin=time.fromisoformat(cita_actualizada["hora_fin"]),
        status=CitaStatus(cita_actualizada["status"]),
        notas=cita_actualizada.get("notas"),
        created_at=cita_actualizada["created_at"],
        updated_at=cita_actualizada["updated_at"]
    )

# =================== DISPONIBILIDAD ===================
@api_router.get("/disponibilidad/{barbero_id}/{fecha}", response_model=DisponibilidadResponse)
async def obtener_disponibilidad(barbero_id: str, fecha: date):
    # Verificar que el barbero existe
    barbero = await db.barberos.find_one({"id": barbero_id})
    if not barbero:
        raise HTTPException(status_code=404, detail="Barbero no encontrado")
    
    # Verificar que la fecha es válida (no domingo, no pasada)
    if fecha < date.today():
        raise HTTPException(status_code=400, detail="No se pueden agendar citas en fechas pasadas")
    
    if fecha.weekday() == 6:  # Domingo
        raise HTTPException(status_code=400, detail="No trabajamos los domingos")
    
    # Horario de trabajo: 9am - 7pm
    hora_inicio = time(9, 0)
    hora_fin = time(19, 0)
    
    # Obtener citas existentes para ese día y barbero
    citas_existentes = await db.citas.find({
        "barbero_id": barbero_id,
        "fecha": fecha.isoformat(),
        "status": {"$in": ["pendiente", "confirmada"]}
    }).to_list(1000)
    
    # Generar slots de 1 hora
    slots = []
    hora_actual = hora_inicio
    
    while hora_actual < hora_fin:
        hora_siguiente = (datetime.combine(fecha, hora_actual) + timedelta(hours=1)).time()
        
        # Verificar si este slot está disponible
        disponible = True
        for cita in citas_existentes:
            cita_inicio = time.fromisoformat(cita["hora_inicio"])
            cita_fin = time.fromisoformat(cita["hora_fin"])
            
            # Si hay solapamiento, no está disponible
            if not (hora_siguiente <= cita_inicio or hora_actual >= cita_fin):
                disponible = False
                break
        
        slots.append(DisponibilidadSlot(
            hora_inicio=hora_actual,
            hora_fin=hora_siguiente,
            disponible=disponible
        ))
        
        hora_actual = hora_siguiente
    
    return DisponibilidadResponse(fecha=fecha, slots=slots)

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
