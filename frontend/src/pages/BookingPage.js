import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Textarea } from "../components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { Calendar } from "../components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "../components/ui/popover";
import { CalendarIcon, Clock, User, Scissors } from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { toast } from "sonner";
import { barbersAPI, servicesAPI, availabilityAPI, appointmentsAPI } from "../services/api";

const BookingPage = () => {
  const [step, setStep] = useState(1);
  const [barberos, setBarberos] = useState([]);
  const [servicios, setServicios] = useState([]);
  const [availability, setAvailability] = useState([]);
  const [loading, setLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    barbero_id: "",
    servicio_id: "",
    fecha: null,
    hora_inicio: "",
    cliente: {
      nombre: "",
      telefono: "",
      email: ""
    },
    notas: ""
  });

  // Cargar datos iniciales
  useEffect(() => {
    const loadInitialData = async () => {
      try {
        const [barberosRes, serviciosRes] = await Promise.all([
          barbersAPI.getAll(),
          servicesAPI.getAll()
        ]);
        setBarberos(barberosRes.data);
        setServicios(serviciosRes.data);
      } catch (error) {
        toast.error("Error al cargar los datos");
      }
    };
    loadInitialData();
  }, []);

  // Cargar disponibilidad cuando se selecciona barbero y fecha
  useEffect(() => {
    if (formData.barbero_id && formData.fecha) {
      loadAvailability();
    }
  }, [formData.barbero_id, formData.fecha]);

  const loadAvailability = async () => {
    try {
      setLoading(true);
      const fecha = format(formData.fecha, 'yyyy-MM-dd');
      const response = await availabilityAPI.getAvailability(formData.barbero_id, fecha);
      setAvailability(response.data.slots);
    } catch (error) {
      toast.error("Error al cargar disponibilidad");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.barbero_id || !formData.servicio_id || !formData.fecha || !formData.hora_inicio) {
      toast.error("Por favor completa todos los campos obligatorios");
      return;
    }

    if (!formData.cliente.nombre || !formData.cliente.telefono) {
      toast.error("Por favor ingresa tu nombre y teléfono");
      return;
    }

    try {
      setLoading(true);
      const citaData = {
        cliente: formData.cliente,
        barbero_id: formData.barbero_id,
        servicio_id: formData.servicio_id,
        fecha: format(formData.fecha, 'yyyy-MM-dd'),
        hora_inicio: formData.hora_inicio,
        notas: formData.notas
      };
      
      await appointmentsAPI.create(citaData);
      toast.success("¡Cita reservada exitosamente!");
      
      // Limpiar formulario
      setFormData({
        barbero_id: "",
        servicio_id: "",
        fecha: null,
        hora_inicio: "",
        cliente: { nombre: "", telefono: "", email: "" },
        notas: ""
      });
      setStep(1);
      
    } catch (error) {
      toast.error(error.response?.data?.detail || "Error al reservar la cita");
    } finally {
      setLoading(false);
    }
  };

  const selectedBarbero = barberos.find(b => b.id === formData.barbero_id);
  const selectedServicio = servicios.find(s => s.id === formData.servicio_id);

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {/* Header */}
      <header className="bg-gray-800/95 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <Link to="/" className="text-2xl font-bold">
              LION <span className="gradient-text">STYLE</span>
            </Link>
            <nav className="flex space-x-6">
              <Link to="/" className="text-gray-300 hover:text-white transition-colors">
                Inicio
              </Link>
              <Link to="/admin" className="text-gray-300 hover:text-white transition-colors">
                Admin
              </Link>
            </nav>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold mb-4">Reservar Cita</h1>
            <p className="text-gray-300">Sigue los pasos para agendar tu cita</p>
          </div>

          {/* Progress Steps */}
          <div className="flex justify-center mb-8">
            <div className="flex items-center space-x-4">
              {[1, 2, 3, 4].map((stepNum) => (
                <div key={stepNum} className="flex items-center">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                    step >= stepNum ? 'bg-purple-600 text-white' : 'bg-gray-700 text-gray-400'
                  }`}>
                    {stepNum}
                  </div>
                  {stepNum < 4 && <div className="w-8 h-px bg-gray-700 mx-2" />}
                </div>
              ))}
            </div>
          </div>

          <Card className="bg-gray-800 border-gray-700">
            <CardContent className="p-6">
              <form onSubmit={handleSubmit}>
                
                {/* Paso 1: Seleccionar Barbero */}
                {step === 1 && (
                  <div>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2 text-white">
                        <User className="w-5 h-5" />
                        Selecciona tu Barbero
                      </CardTitle>
                      <CardDescription>Elige el barbero de tu preferencia</CardDescription>
                    </CardHeader>
                    
                    <div className="grid md:grid-cols-2 gap-4">
                      {barberos.map((barbero) => (
                        <Card 
                          key={barbero.id}
                          className={`cursor-pointer transition-all ${
                            formData.barbero_id === barbero.id 
                              ? 'bg-purple-600 border-purple-500' 
                              : 'bg-gray-700 border-gray-600 hover:bg-gray-600'
                          }`}
                          onClick={() => setFormData({...formData, barbero_id: barbero.id})}
                        >
                          <CardContent className="p-4">
                            <h3 className="font-semibold text-white">{barbero.nombre}</h3>
                            <p className="text-sm text-gray-300 mb-2">{barbero.experiencia_anos} años de experiencia</p>
                            <div className="flex flex-wrap gap-1">
                              {barbero.especialidades.slice(0, 3).map((esp, idx) => (
                                <span key={idx} className="text-xs bg-gray-600 px-2 py-1 rounded">
                                  {esp}
                                </span>
                              ))}
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                    
                    <div className="flex justify-end mt-6">
                      <Button 
                        type="button" 
                        onClick={() => setStep(2)}
                        disabled={!formData.barbero_id}
                        className="bg-purple-600 hover:bg-purple-700"
                      >
                        Siguiente
                      </Button>
                    </div>
                  </div>
                )}

                {/* Paso 2: Seleccionar Servicio */}
                {step === 2 && (
                  <div>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2 text-white">
                        <Scissors className="w-5 h-5" />
                        Selecciona tu Servicio
                      </CardTitle>
                      <CardDescription>Elige el servicio que deseas</CardDescription>
                    </CardHeader>
                    
                    <div className="grid md:grid-cols-2 gap-4">
                      {servicios.map((servicio) => (
                        <Card 
                          key={servicio.id}
                          className={`cursor-pointer transition-all ${
                            formData.servicio_id === servicio.id 
                              ? 'bg-purple-600 border-purple-500' 
                              : 'bg-gray-700 border-gray-600 hover:bg-gray-600'
                          }`}
                          onClick={() => setFormData({...formData, servicio_id: servicio.id})}
                        >
                          <CardContent className="p-4">
                            <div className="flex justify-between items-start mb-2">
                              <h3 className="font-semibold text-white">{servicio.nombre}</h3>
                              <span className="text-purple-400 font-bold">${servicio.precio}</span>
                            </div>
                            <p className="text-sm text-gray-300 mb-2">{servicio.descripcion}</p>
                            <p className="text-xs text-gray-400">{servicio.duracion_minutos} minutos</p>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                    
                    <div className="flex justify-between mt-6">
                      <Button 
                        type="button" 
                        variant="outline" 
                        onClick={() => setStep(1)}
                        className="border-gray-600 text-gray-300 hover:bg-gray-700"
                      >
                        Anterior
                      </Button>
                      <Button 
                        type="button" 
                        onClick={() => setStep(3)}
                        disabled={!formData.servicio_id}
                        className="bg-purple-600 hover:bg-purple-700"
                      >
                        Siguiente
                      </Button>
                    </div>
                  </div>
                )}

                {/* Paso 3: Seleccionar Fecha y Hora */}
                {step === 3 && (
                  <div>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2 text-white">
                        <CalendarIcon className="w-5 h-5" />
                        Selecciona Fecha y Hora
                      </CardTitle>
                      <CardDescription>Elige cuando quieres tu cita</CardDescription>
                    </CardHeader>
                    
                    <div className="grid md:grid-cols-2 gap-6">
                      {/* Calendario */}
                      <div>
                        <Label className="text-white">Fecha</Label>
                        <Popover>
                          <PopoverTrigger asChild>
                            <Button
                              variant="outline"
                              className={`w-full justify-start text-left font-normal bg-gray-700 border-gray-600 ${
                                !formData.fecha && "text-gray-400"
                              }`}
                            >
                              <CalendarIcon className="mr-2 h-4 w-4" />
                              {formData.fecha ? format(formData.fecha, "PPP", { locale: es }) : "Selecciona una fecha"}
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0 bg-gray-800 border-gray-600">
                            <Calendar
                              mode="single"
                              selected={formData.fecha}
                              onSelect={(date) => setFormData({...formData, fecha: date, hora_inicio: ""})}
                              disabled={(date) => date < new Date() || date.getDay() === 0}
                              initialFocus
                              className="text-white"
                            />
                          </PopoverContent>
                        </Popover>
                      </div>

                      {/* Horarios */}
                      <div>
                        <Label className="text-white">Hora</Label>
                        {formData.fecha ? (
                          loading ? (
                            <div className="text-center py-4">Cargando horarios...</div>
                          ) : (
                            <div className="grid grid-cols-2 gap-2 mt-2">
                              {availability.filter(slot => slot.disponible).map((slot) => (
                                <Button
                                  key={slot.hora_inicio}
                                  type="button"
                                  variant={formData.hora_inicio === slot.hora_inicio ? "default" : "outline"}
                                  className={`${
                                    formData.hora_inicio === slot.hora_inicio 
                                      ? 'bg-purple-600 hover:bg-purple-700' 
                                      : 'bg-gray-700 border-gray-600 hover:bg-gray-600'
                                  }`}
                                  onClick={() => setFormData({...formData, hora_inicio: slot.hora_inicio})}
                                >
                                  {slot.hora_inicio.slice(0, 5)}
                                </Button>
                              ))}
                              {availability.filter(slot => slot.disponible).length === 0 && (
                                <p className="col-span-2 text-center text-gray-400 py-4">
                                  No hay horarios disponibles para esta fecha
                                </p>
                              )}
                            </div>
                          )
                        ) : (
                          <p className="text-gray-400 text-center py-4">Primero selecciona una fecha</p>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex justify-between mt-6">
                      <Button 
                        type="button" 
                        variant="outline" 
                        onClick={() => setStep(2)}
                        className="border-gray-600 text-gray-300 hover:bg-gray-700"
                      >
                        Anterior
                      </Button>
                      <Button 
                        type="button" 
                        onClick={() => setStep(4)}
                        disabled={!formData.fecha || !formData.hora_inicio}
                        className="bg-purple-600 hover:bg-purple-700"
                      >
                        Siguiente
                      </Button>
                    </div>
                  </div>
                )}

                {/* Paso 4: Datos del Cliente */}
                {step === 4 && (
                  <div>
                    <CardHeader>
                      <CardTitle className="text-white">Confirma tu Reserva</CardTitle>
                      <CardDescription>Ingresa tus datos para completar la reserva</CardDescription>
                    </CardHeader>
                    
                    {/* Resumen de la cita */}
                    <Card className="mb-6 bg-gray-700 border-gray-600">
                      <CardHeader>
                        <CardTitle className="text-lg text-white">Resumen de tu Cita</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <p className="text-gray-400">Barbero:</p>
                            <p className="text-white font-semibold">{selectedBarbero?.nombre}</p>
                          </div>
                          <div>
                            <p className="text-gray-400">Servicio:</p>
                            <p className="text-white font-semibold">{selectedServicio?.nombre}</p>
                          </div>
                          <div>
                            <p className="text-gray-400">Fecha:</p>
                            <p className="text-white font-semibold">
                              {formData.fecha && format(formData.fecha, "PPP", { locale: es })}
                            </p>
                          </div>
                          <div>
                            <p className="text-gray-400">Hora:</p>
                            <p className="text-white font-semibold">{formData.hora_inicio?.slice(0, 5)}</p>
                          </div>
                          <div>
                            <p className="text-gray-400">Precio:</p>
                            <p className="text-purple-400 font-bold text-lg">${selectedServicio?.precio}</p>
                          </div>
                          <div>
                            <p className="text-gray-400">Duración:</p>
                            <p className="text-white font-semibold">{selectedServicio?.duracion_minutos} min</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    {/* Formulario de datos del cliente */}
                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="nombre" className="text-white">Nombre completo *</Label>
                        <Input
                          id="nombre"
                          value={formData.cliente.nombre}
                          onChange={(e) => setFormData({
                            ...formData, 
                            cliente: {...formData.cliente, nombre: e.target.value}
                          })}
                          className="bg-gray-700 border-gray-600 text-white"
                          placeholder="Tu nombre completo"
                        />
                      </div>
                      <div>
                        <Label htmlFor="telefono" className="text-white">Teléfono *</Label>
                        <Input
                          id="telefono"
                          value={formData.cliente.telefono}
                          onChange={(e) => setFormData({
                            ...formData, 
                            cliente: {...formData.cliente, telefono: e.target.value}
                          })}
                          className="bg-gray-700 border-gray-600 text-white"
                          placeholder="+52-xxx-xxx-xxxx"
                        />
                      </div>
                    </div>
                    
                    <div className="mt-4">
                      <Label htmlFor="email" className="text-white">Email (opcional)</Label>
                      <Input
                        id="email"
                        type="email"
                        value={formData.cliente.email}
                        onChange={(e) => setFormData({
                          ...formData, 
                          cliente: {...formData.cliente, email: e.target.value}
                        })}
                        className="bg-gray-700 border-gray-600 text-white"
                        placeholder="tu@email.com"
                      />
                    </div>
                    
                    <div className="mt-4">
                      <Label htmlFor="notas" className="text-white">Notas adicionales</Label>
                      <Textarea
                        id="notas"
                        value={formData.notas}
                        onChange={(e) => setFormData({...formData, notas: e.target.value})}
                        className="bg-gray-700 border-gray-600 text-white"
                        placeholder="Alguna preferencia especial..."
                      />
                    </div>
                    
                    <div className="flex justify-between mt-6">
                      <Button 
                        type="button" 
                        variant="outline" 
                        onClick={() => setStep(3)}
                        className="border-gray-600 text-gray-300 hover:bg-gray-700"
                      >
                        Anterior
                      </Button>
                      <Button 
                        type="submit"
                        disabled={loading}
                        className="bg-purple-600 hover:bg-purple-700"
                      >
                        {loading ? "Reservando..." : "Confirmar Reserva"}
                      </Button>
                    </div>
                  </div>
                )}
                
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default BookingPage;