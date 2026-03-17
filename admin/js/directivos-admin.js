// Gestión de Directivos - Panel de Administración
class DirectivosAdmin {
    constructor() {
        this.API_BASE_URL = 'http://localhost:3000/api';
        this.init();
    }

    init() {
        this.bindEvents();
        this.cargarDirectivos();
    }

    bindEvents() {
        // Botón nuevo directivo
        document.getElementById('btn-nuevo-directivo')?.addEventListener('click', () => {
            this.abrirModalDirectivo();
        });

        // Formulario directivo
        document.getElementById('form-directivo')?.addEventListener('submit', (e) => {
            this.guardarDirectivo(e);
        });

        // Preview de imagen
        document.getElementById('directivo-imagen')?.addEventListener('change', (e) => {
            this.mostrarPreviewImagen(e, 'directivo-imagen-preview');
        });

        // Cerrar modales al hacer clic en la X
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

        // Navegación entre secciones
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const section = e.target.dataset.section;
                this.cambiarSeccion(section);
            });
        });
    }

    cambiarSeccion(seccion) {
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
    }

    async cargarDirectivos() {
        const container = document.getElementById('directivos-list');
        if (!container) return;

        try {
            container.innerHTML = '<div class="loading">Cargando directivos...</div>';
            
            const response = await fetch(`${this.API_BASE_URL}/directivos`);
            const result = await response.json();

            if (result.success) {
                this.mostrarDirectivos(result.data, container);
            } else {
                throw new Error(result.error);
            }
        } catch (error) {
            console.error('Error cargando directivos:', error);
            container.innerHTML = `
                <div class="error">
                    <p>Error cargando directivos: ${error.message}</p>
                    <button onclick="directivosAdmin.cargarDirectivos()">Reintentar</button>
                </div>
            `;
        }
    }

    mostrarDirectivos(directivos, container) {
        if (directivos.length === 0) {
            container.innerHTML = '<div class="no-data">No hay directivos registrados</div>';
            return;
        }

        // Ordenar por campo "orden"
        const directivosOrdenados = [...directivos].sort((a, b) => (a.orden || 0) - (b.orden || 0));

        container.innerHTML = directivosOrdenados.map(directivo => `
            <div class="item-card" data-id="${directivo.id}">
                <div class="item-header">
                    <h3>${directivo.nombre}</h3>
                    <span class="badge ${directivo.clase === 'principal' ? 'badge-principal' : ''}">
                        ${directivo.clase === 'principal' ? '👑 Principal' : 'Normal'}
                    </span>
                </div>
                
                ${directivo.imagen ? `
                    <div class="item-image">
                        <img src="${directivo.imagen}" alt="${directivo.nombre}" 
                             onerror="this.style.display='none'">
                    </div>
                ` : ''}
                
                <div class="item-content">
                    <p><strong>🎯 Cargo:</strong> ${directivo.cargo}</p>
                    <p><strong>📝 Descripción:</strong> ${directivo.descripcion || 'Sin descripción'}</p>
                    <p><strong>🔢 Orden:</strong> ${directivo.orden || 1}</p>
                </div>
                
                <div class="item-actions">
                    <button class="btn-edit" onclick="directivosAdmin.editarDirectivo(${directivo.id})">
                        ✏️ Editar
                    </button>
                    <button class="btn-delete" onclick="directivosAdmin.eliminarDirectivo(${directivo.id})">
                        🗑️ Eliminar
                    </button>
                </div>
            </div>
        `).join('');
    }

    abrirModalDirectivo(directivo = null) {
        const modal = document.getElementById('modal-directivo');
        const titulo = document.getElementById('modal-directivo-titulo');
        const form = document.getElementById('form-directivo');
        
        if (directivo) {
            titulo.textContent = 'Editar Directivo';
            this.llenarFormularioDirectivo(directivo);
        } else {
            titulo.textContent = 'Nuevo Directivo';
            form.reset();
            document.getElementById('directivo-imagen-preview').innerHTML = '';
            document.getElementById('directivo-orden').value = 1;
            document.getElementById('directivo-clase').value = '';
        }
        
        modal.style.display = 'block';
    }

    llenarFormularioDirectivo(directivo) {
        document.getElementById('directivo-id').value = directivo.id;
        document.getElementById('directivo-nombre').value = directivo.nombre;
        document.getElementById('directivo-cargo').value = directivo.cargo;
        document.getElementById('directivo-descripcion').value = directivo.descripcion || '';
        document.getElementById('directivo-orden').value = directivo.orden || 1;
        document.getElementById('directivo-clase').value = directivo.clase || '';

        // Preview de imagen existente
        const preview = document.getElementById('directivo-imagen-preview');
        if (directivo.imagen) {
            preview.innerHTML = `<img src="${directivo.imagen}" alt="Preview" style="max-width: 200px; border-radius: 4px;">`;
        }
    }

    async guardarDirectivo(event) {
        event.preventDefault();
        
        const id = document.getElementById('directivo-id').value;
        const form = document.getElementById('form-directivo');
        const formData = new FormData(form);

        try {
            let response;
            if (id) {
                // Actualizar directivo existente
                response = await fetch(`${this.API_BASE_URL}/directivos/${id}`, {
                    method: 'PUT',
                    body: formData
                });
            } else {
                // Crear nuevo directivo
                response = await fetch(`${this.API_BASE_URL}/directivos`, {
                    method: 'POST',
                    body: formData
                });
            }

            const result = await response.json();

            if (result.success) {
                this.mostrarMensaje(
                    `Directivo ${id ? 'actualizado' : 'creado'} correctamente`, 
                    'success'
                );
                this.cerrarModal('modal-directivo');
                this.cargarDirectivos();
            } else {
                throw new Error(result.error || 'Error desconocido');
            }
        } catch (error) {
            console.error('Error guardando directivo:', error);
            this.mostrarMensaje(`Error: ${error.message}`, 'error');
        }
    }

    async editarDirectivo(id) {
        try {
            const response = await fetch(`${this.API_BASE_URL}/directivos/${id}`);
            const result = await response.json();

            if (result.success) {
                this.abrirModalDirectivo(result.data);
            } else {
                throw new Error(result.error);
            }
        } catch (error) {
            console.error('Error cargando directivo:', error);
            this.mostrarMensaje(`Error cargando directivo: ${error.message}`, 'error');
        }
    }

    async eliminarDirectivo(id) {
        if (!confirm('¿Está seguro de que desea eliminar este directivo?')) {
            return;
        }

        try {
            const response = await fetch(`${this.API_BASE_URL}/directivos/${id}`, {
                method: 'DELETE'
            });
            
            const result = await response.json();

            if (result.success) {
                this.mostrarMensaje('Directivo eliminado correctamente', 'success');
                this.cargarDirectivos();
            } else {
                throw new Error(result.error);
            }
        } catch (error) {
            console.error('Error eliminando directivo:', error);
            this.mostrarMensaje(`Error eliminando directivo: ${error.message}`, 'error');
        }
    }

    mostrarPreviewImagen(event, previewId) {
        const file = event.target.files[0];
        const preview = document.getElementById(previewId);
        
        if (file) {
            const reader = new FileReader();
            reader.onload = function(e) {
                preview.innerHTML = `<img src="${e.target.result}" alt="Preview" style="max-width: 200px; border-radius: 4px;">`;
            };
            reader.readAsDataURL(file);
        } else {
            preview.innerHTML = '';
        }
    }

    cerrarModal(modalId) {
        document.getElementById(modalId).style.display = 'none';
    }

    mostrarMensaje(mensaje, tipo = 'info') {
        // Crear elemento de mensaje
        const mensajeElement = document.createElement('div');
        mensajeElement.className = `mensaje-usuario mensaje-${tipo}`;
        mensajeElement.innerHTML = `
            <span class="mensaje-texto">${mensaje}</span>
            <button class="mensaje-cerrar" onclick="this.parentElement.remove()">×</button>
        `;
        
        // Estilos inline para el mensaje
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
        
        // Colores según el tipo
        const colores = {
            success: '#28a745',
            error: '#dc3545',
            warning: '#ffc107',
            info: '#17a2b8'
        };
        
        mensajeElement.style.background = colores[tipo] || colores.info;
        
        // Botón cerrar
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
        
        // Agregar al documento
        document.body.appendChild(mensajeElement);
        
        // Auto-eliminar después de 5 segundos
        setTimeout(() => {
            if (mensajeElement.parentElement) {
                mensajeElement.style.animation = 'slideOutRight 0.3s ease';
                setTimeout(() => mensajeElement.remove(), 300);
            }
        }, 5000);
    }
}

// Inicializar cuando el DOM esté listo
let directivosAdmin;
document.addEventListener('DOMContentLoaded', function() {
    directivosAdmin = new DirectivosAdmin();
});