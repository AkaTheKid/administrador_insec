// JavaScript principal del Panel de Administración
class AdminApp {
    constructor() {
        this.currentSection = 'directivos';
        this.init();
    }

    init() {
        this.bindEvents();
        this.initializeApp();
    }

    bindEvents() {
        // Navegación entre secciones
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.cambiarSeccion(e.target.dataset.section);
            });
        });

        // Cerrar modales
        document.querySelectorAll('.modal .close').forEach(closeBtn => {
            closeBtn.addEventListener('click', function() {
                this.closest('.modal').style.display = 'none';
            });
        });

        // Cerrar modales al hacer clic fuera
        window.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                e.target.style.display = 'none';
            }
        });
    }

    initializeApp() {
        console.log('🚀 Panel de Administración INSEC inicializado');
        this.cambiarSeccion('directivos');
    }

    cambiarSeccion(seccion) {
        this.currentSection = seccion;
        
        // Actualizar botones de navegación
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-section="${seccion}"]`).classList.add('active');

        // Mostrar/ocultar secciones
        document.querySelectorAll('.admin-section').forEach(section => {
            section.classList.remove('active');
        });
        document.getElementById(`${seccion}-section`).classList.add('active');

        console.log(`📂 Sección cambiada a: ${seccion}`);
    }

    // Función global para cerrar modales
    cerrarModal(modalId) {
        document.getElementById(modalId).style.display = 'none';
    }

    // Función global para mostrar mensajes
    mostrarMensaje(mensaje, tipo = 'info') {
        const mensajeElement = document.createElement('div');
        mensajeElement.className = `mensaje-usuario mensaje-${tipo}`;
        mensajeElement.innerHTML = `
            <span class="mensaje-texto">${mensaje}</span>
            <button class="mensaje-cerrar" onclick="this.parentElement.remove()">×</button>
        `;
        
        mensajeElement.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 1rem 1.5rem;
            border-radius: 8px;
            color: white;
            z-index: 10000;
            display: flex;
            align-items: center;
            gap: 1rem;
            max-width: 400px;
            box-shadow: 0 4px 15px rgba(0,0,0,0.2);
            animation: slideInRight 0.3s ease;
        `;
        
        const colores = {
            success: '#28a745',
            error: '#dc3545',
            warning: '#ffc107',
            info: '#17a2b8'
        };
        
        mensajeElement.style.background = colores[tipo] || colores.info;
        
        const cerrarBtn = mensajeElement.querySelector('.mensaje-cerrar');
        cerrarBtn.style.cssText = `
            background: none;
            border: none;
            color: white;
            font-size: 1.5rem;
            cursor: pointer;
            padding: 0;
            width: 24px;
            height: 24px;
            display: flex;
            align-items: center;
            justify-content: center;
        `;
        
        document.body.appendChild(mensajeElement);
        
        setTimeout(() => {
            if (mensajeElement.parentElement) {
                mensajeElement.style.animation = 'slideOutRight 0.3s ease';
                setTimeout(() => mensajeElement.remove(), 300);
            }
        }, 5000);
    }
}

// Inicializar la aplicación cuando el DOM esté listo
let adminApp;
document.addEventListener('DOMContentLoaded', function() {
    adminApp = new AdminApp();
});

// Funciones globales para uso en HTML
function cerrarModal(modalId) {
    if (adminApp) {
        adminApp.cerrarModal(modalId);
    } else {
        document.getElementById(modalId).style.display = 'none';
    }
}