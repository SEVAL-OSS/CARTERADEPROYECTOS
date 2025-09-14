import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { Badge } from "../components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { Calendar, Clock, User, Phone, Mail, MessageCircle, Check, X, AlertCircle } from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { toast } from "sonner";
import { barbersAPI, appointmentsAPI } from "../services/api";

const AdminPage = () => {
  const [barberos, setBarberos] = useState([]);
  const [selectedBarbero, setSelectedBarbero] = useState("");
  const [citas, setCitas] = useState([]);
  const [loading, setLoading] = useState(false);

  // Cargar barberos al montar el componente
  useEffect(() => {
    const loadBarberos = async () => {
      try {
        const response = await barbersAPI.getAll();
        setBarberos(response.data);
        if (response.data.length > 0) {
          setSelectedBarbero(response.data[0].id);
        }
      } catch (error) {
        toast.error("Error al cargar los barberos");
      }
    };
    loadBarberos();
  }, []);

  // Cargar citas cuando se selecciona un barbero
  useEffect(() => {
    if (selectedBarbero) {
      loadCitas();
    }
  }, [selectedBarbero]);

  const loadCitas = async () => {
    try {
      setLoading(true);
      const response = await appointmentsAPI.getByBarberId(selectedBarbero);
      // Ordenar citas por fecha y hora
      const citasOrdenadas = response.data.sort((a, b) => {
        const fechaA = new Date(`${a.fecha}T${a.hora_inicio}`);
        const fechaB = new Date(`${b.fecha}T${b.hora_inicio}`);
        return fechaA - fechaB;
      });
      setCitas(citasOrdenadas);
    } catch (error) {
      toast.error("Error al cargar las citas");
    } finally {
      setLoading(false);
    }
  };

  const updateCitaStatus = async (citaId, newStatus) => {
    try {
      await appointmentsAPI.updateStatus(citaId, newStatus);
      toast.success(`Cita ${newStatus} exitosamente`);
      loadCitas(); // Recargar las citas
    } catch (error) {
      toast.error("Error al actualizar la cita");
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      pendiente: { color: "bg-yellow-500", text: "Pendiente", icon: AlertCircle },
      confirmada: { color: "bg-green-500", text: "Confirmada", icon: Check },
      cancelada: { color: "bg-red-500", text: "Cancelada", icon: X },
      completada: { color: "bg-blue-500", text: "Completada", icon: Check }
    };

    const config = statusConfig[status] || statusConfig.pendiente;
    const Icon = config.icon;

    return (
      <Badge className={`${config.color} text-white`}>
        <Icon className="w-3 h-3 mr-1" />
        {config.text}
      </Badge>
    );
  };

  const getStatusActions = (cita) => {
    const actions = [];
    
    if (cita.status === "pendiente") {
      actions.push(
        <Button
          key="confirmar"
          size="sm"
          className="bg-green-600 hover:bg-green-700"
          onClick={() => updateCitaStatus(cita.id, "confirmada")}
        >
          <Check className="w-4 h-4 mr-1" />
          Confirmar
        </Button>
      );
      actions.push(
        <Button
          key="cancelar"
          size="sm"
          variant="destructive"
          onClick={() => updateCitaStatus(cita.id, "cancelada")}
        >
          <X className="w-4 h-4 mr-1" />
          Cancelar
        </Button>
      );
    }
    
    if (cita.status === "confirmada") {
      actions.push(
        <Button
          key="completar"
          size="sm"
          className="bg-blue-600 hover:bg-blue-700"
          onClick={() => updateCitaStatus(cita.id, "completada")}
        >
          <Check className="w-4 h-4 mr-1" />
          Completar
        </Button>
      );
      actions.push(
        <Button
          key="cancelar"
          size="sm"
          variant="destructive"
          onClick={() => updateCitaStatus(cita.id, "cancelada")}
        >
          <X className="w-4 h-4 mr-1" />
          Cancelar
        </Button>
      );
    }

    return actions;
  };

  const filterCitasByStatus = (status) => {
    return citas.filter(cita => cita.status === status);
  };

  const selectedBarberoInfo = barberos.find(b => b.id === selectedBarbero);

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
              <Link to="/reservar" className="text-gray-300 hover:text-white transition-colors">
                Reservar
              </Link>
            </nav>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold mb-4">Panel de Administración</h1>
            <p className="text-gray-300">Gestiona las citas de tus barberos</p>
          </div>

          {/* Selector de Barbero */}
          <Card className="mb-6 bg-gray-800 border-gray-700">
            <CardHeader>
              <CardTitle className="text-white">Seleccionar Barbero</CardTitle>
              <CardDescription>Elige el barbero para ver sus citas</CardDescription>
            </CardHeader>
            <CardContent>
              <Select value={selectedBarbero} onValueChange={setSelectedBarbero}>
                <SelectTrigger className="bg-gray-700 border-gray-600 text-white">
                  <SelectValue placeholder="Selecciona un barbero" />
                </SelectTrigger>
                <SelectContent className="bg-gray-800 border-gray-600">
                  {barberos.map((barbero) => (
                    <SelectItem key={barbero.id} value={barbero.id} className="text-white">
                      {barbero.nombre} - {barbero.experiencia_anos} años exp.
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {selectedBarberoInfo && (
                <div className="mt-4 p-4 bg-gray-700 rounded-lg">
                  <h3 className="font-semibold text-white mb-2">{selectedBarberoInfo.nombre}</h3>
                  <p className="text-gray-300 text-sm mb-2">{selectedBarberoInfo.descripcion}</p>
                  <div className="flex flex-wrap gap-2">
                    {selectedBarberoInfo.especialidades.map((esp, idx) => (
                      <Badge key={idx} variant="secondary">
                        {esp}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Tabs de Citas */}
          {selectedBarbero && (
            <Tabs defaultValue="todas" className="w-full">
              <TabsList className="grid w-full grid-cols-5 bg-gray-800">
                <TabsTrigger value="todas" className="data-[state=active]:bg-purple-600">
                  Todas ({citas.length})
                </TabsTrigger>
                <TabsTrigger value="pendiente" className="data-[state=active]:bg-yellow-600">
                  Pendientes ({filterCitasByStatus('pendiente').length})
                </TabsTrigger>
                <TabsTrigger value="confirmada" className="data-[state=active]:bg-green-600">
                  Confirmadas ({filterCitasByStatus('confirmada').length})
                </TabsTrigger>
                <TabsTrigger value="completada" className="data-[state=active]:bg-blue-600">
                  Completadas ({filterCitasByStatus('completada').length})
                </TabsTrigger>
                <TabsTrigger value="cancelada" className="data-[state=active]:bg-red-600">
                  Canceladas ({filterCitasByStatus('cancelada').length})
                </TabsTrigger>
              </TabsList>

              {/* Todas las citas */}
              <TabsContent value="todas">
                <CitasList citas={citas} loading={loading} onStatusUpdate={getStatusActions} getStatusBadge={getStatusBadge} />
              </TabsContent>

              {/* Citas pendientes */}
              <TabsContent value="pendiente">
                <CitasList 
                  citas={filterCitasByStatus('pendiente')} 
                  loading={loading} 
                  onStatusUpdate={getStatusActions} 
                  getStatusBadge={getStatusBadge} 
                />
              </TabsContent>

              {/* Citas confirmadas */}
              <TabsContent value="confirmada">
                <CitasList 
                  citas={filterCitasByStatus('confirmada')} 
                  loading={loading} 
                  onStatusUpdate={getStatusActions} 
                  getStatusBadge={getStatusBadge} 
                />
              </TabsContent>

              {/* Citas completadas */}
              <TabsContent value="completada">
                <CitasList 
                  citas={filterCitasByStatus('completada')} 
                  loading={loading} 
                  onStatusUpdate={getStatusActions} 
                  getStatusBadge={getStatusBadge} 
                />
              </TabsContent>

              {/* Citas canceladas */}
              <TabsContent value="cancelada">
                <CitasList 
                  citas={filterCitasByStatus('cancelada')} 
                  loading={loading} 
                  onStatusUpdate={getStatusActions} 
                  getStatusBadge={getStatusBadge} 
                />
              </TabsContent>
            </Tabs>
          )}
        </div>
      </div>
    </div>
  );
};

// Componente para mostrar la lista de citas
const CitasList = ({ citas, loading, onStatusUpdate, getStatusBadge }) => {
  if (loading) {
    return (
      <div className="text-center py-8">
        <div className="text-gray-400">Cargando citas...</div>
      </div>
    );
  }

  if (citas.length === 0) {
    return (
      <div className="text-center py-8">
        <div className="text-gray-400">No hay citas en esta categoría</div>
      </div>
    );
  }

  return (
    <div className="grid gap-4">
      {citas.map((cita) => {
        const fechaCita = new Date(`${cita.fecha}T${cita.hora_inicio}`);
        const esHoy = new Date().toDateString() === fechaCita.toDateString();
        const esFuturo = fechaCita > new Date();

        return (
          <Card key={cita.id} className="bg-gray-800 border-gray-700">
            <CardContent className="p-6">
              <div className="flex justify-between items-start mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <h3 className="text-lg font-semibold text-white">{cita.cliente.nombre}</h3>
                    {getStatusBadge(cita.status)}
                    {esHoy && <Badge className="bg-orange-500 text-white">HOY</Badge>}
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-gray-300">
                        <Calendar className="w-4 h-4" />
                        {format(fechaCita, "EEEE, d 'de' MMMM 'de' yyyy", { locale: es })}
                      </div>
                      <div className="flex items-center gap-2 text-gray-300">
                        <Clock className="w-4 h-4" />
                        {cita.hora_inicio.slice(0, 5)} - {cita.hora_fin.slice(0, 5)}
                      </div>
                      <div className="flex items-center gap-2 text-gray-300">
                        <User className="w-4 h-4" />
                        {cita.servicio.nombre} (${cita.servicio.precio})
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-gray-300">
                        <Phone className="w-4 h-4" />
                        {cita.cliente.telefono}
                      </div>
                      {cita.cliente.email && (
                        <div className="flex items-center gap-2 text-gray-300">
                          <Mail className="w-4 h-4" />
                          {cita.cliente.email}
                        </div>
                      )}
                      {cita.notas && (
                        <div className="flex items-start gap-2 text-gray-300">
                          <MessageCircle className="w-4 h-4 mt-0.5" />
                          <span className="text-sm">{cita.notas}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Acciones */}
              <div className="flex gap-2 pt-4 border-t border-gray-700">
                {onStatusUpdate(cita)}
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
};

export default AdminPage;