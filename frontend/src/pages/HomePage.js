import React from "react";
import { Link } from "react-router-dom";

const HomePage = () => {
  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {/* Header */}
      <header className="relative z-10 bg-gray-800/95 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="animate-slide-in-left">
              <h1 className="text-2xl font-bold text-white">
                LION <span className="gradient-text">STYLE</span>
              </h1>
            </div>
            <nav className="hidden md:flex space-x-8">
              <Link to="/" className="text-white hover:text-purple-400 transition-colors">
                Inicio
              </Link>
              <Link to="/reservar" className="text-white hover:text-purple-400 transition-colors">
                Reservar Cita
              </Link>
              <Link to="/admin" className="text-white hover:text-purple-400 transition-colors">
                Panel Admin
              </Link>
            </nav>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative py-20 overflow-hidden">
        <div className="container mx-auto px-4 text-center">
          <div className="animate-fade-in">
            <h2 className="text-5xl md:text-7xl font-bold mb-6">
              TU ESTILO,
              <br />
              <span className="gradient-text">NUESTRA PASIÓN</span>
            </h2>
            <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto">
              Experimenta el arte del cuidado masculino con nuestros barberos profesionales. 
              Cortes modernos, técnicas clásicas, resultados excepcionales.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/reservar"
                className="bg-purple-600 text-white px-8 py-4 rounded-xl font-semibold hover:bg-purple-700 transition-all hover:scale-105 hover-lift"
              >
                Reservar Cita
              </Link>
              <Link
                to="/admin"
                className="bg-gray-700 text-white px-8 py-4 rounded-xl font-semibold hover:bg-gray-600 transition-all hover:scale-105"
              >
                Panel Admin
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Services Preview */}
      <section className="py-16 bg-gray-800">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12 animate-fade-in">
            <h3 className="text-3xl font-bold mb-4">Nuestros Servicios</h3>
            <p className="text-gray-300">Servicios profesionales para el hombre moderno</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { title: "Corte Clásico", desc: "Técnicas tradicionales con toque moderno", icon: "✂️", price: "$25" },
              { title: "Arreglo de Barba", desc: "Perfilado y cuidado profesional", icon: "🧔", price: "$15" },
              { title: "Combo Completo", desc: "Corte + Barba en un solo servicio", icon: "💫", price: "$35" },
            ].map((service, index) => (
              <div
                key={service.title}
                className="bg-gray-900 p-6 rounded-xl hover-lift animate-scale-in text-center border border-gray-700"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="text-4xl mb-4">{service.icon}</div>
                <h4 className="text-xl font-semibold mb-2">{service.title}</h4>
                <p className="text-gray-300 mb-4">{service.desc}</p>
                <p className="text-purple-400 font-bold text-lg">{service.price}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-purple-600 text-white">
        <div className="container mx-auto px-4 text-center">
          <h3 className="text-3xl font-bold mb-4">¿Listo para tu nuevo look?</h3>
          <p className="text-xl mb-8 opacity-90">Reserva tu cita con nuestros expertos barberos</p>
          <Link
            to="/reservar"
            className="inline-block bg-white text-purple-600 px-8 py-4 rounded-xl font-semibold hover:bg-gray-100 transition-all hover:scale-105"
          >
            Reservar Ahora
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-8">
        <div className="container mx-auto px-4 text-center">
          <p className="mb-4">
            <span className="text-white font-bold">LION STYLE</span> - Tu barbería de confianza
          </p>
          <p className="text-sm">
            Horarios: Lunes a Sábado de 9:00 AM a 7:00 PM
          </p>
        </div>
      </footer>
    </div>
  );
};

export default HomePage;