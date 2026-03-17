// Gestión de Noticias - Panel de Administración
class NoticiasAdmin {
    constructor() {
        this.API_BASE_URL = 'http://localhost:3000/api';
        this.init();
    }

    init() {
        this.bindEvents();
        this.cargarNoticias();
    }

    bindEvents() {
        // Botón nueva noticia
        document.getElementById('btn-nueva-noticia')?.addEventListener('click', () => {
            this.abrirModalNoticia();
        });

        // Formulario noticia
        document.getElementById('form-noticia')?.addEventListener('submit', (e) => {
            this.guardarNoticia(e);
        });

        // Preview de imagen
        document.getElementById('noticia-imagen')?.addEventListener('change', (e) => {
            this.mostrarPreviewImagen(e, 'noticia-imagen-preview');
        });
    }

    async cargarNoticias() {
        const container = document.getElementById('noticias-list');
        if (!container) return;

        try {
            container.innerHTML = '<div class="loading">Cargando noticias...</div>';
            
            const response = await fetch(`${this.API_BASE_URL}/noticias`);
            const result = await response.json();

            if (result.success) {
                this.mostrarNoticias(result.data, container);
            } else {
                throw new Error(result.error);
            }
        } catch (error) {
            console.error('Error cargando noticias:', error);
            container.innerHTML = `
                <div class="error">
                    <p>Error cargando noticias: ${error.message}</p>
                    <button onclick="noticiasAdmin.cargarNoticias()">Reintentar</button>
                </div>
            `;
        }
    }

    mostrarNoticias(noticias, container) {
        if (noticias.length === 0) {
            container.innerHTML = '<div class="no-data">No hay noticias registradas</div>';
            return;
        }

        container.innerHTML = noticias.map(noticia => `
            <div class="item-card" data-id="${noticia.id}">
                <div class="item-header">
                    <h3>${noticia.titulo}</h3>
                    <span class="badge ${noticia.destacada ? 'badge-destacada' : ''}">
                        ${noticia.destacada ? '⭐ Destacada' : 'Normal'}
                    </span>
                </div>
                
                ${noticia.imagen ? `
                    <div class="item-image">
                        <img src="${noticia.imagen}" alt="${noticia.titulo}" 
                             onerror="this.style.display='none'">
                    </div>
                ` : ''}
                
                <div class="item-content">
                    <p><strong>📅 Fecha:</strong> ${noticia.fecha}</p>
                    <p><strong>📝 Descripción:</strong> ${noticia.descripcion}</p>
                    ${noticia.enlace ? `<p><strong>🔗 Enlace:</strong> ${noticia.enlace}</p>` : ''}
                </div>
                
                <div class="item-actions">
                    <button class="btn-edit" onclick="noticiasAdmin.editarNoticia(${noticia.id})">
                        ✏️ Editar
                    </button>
                    <button class="btn-delete" onclick="noticiasAdmin.eliminarNoticia(${noticia.id})">
                        🗑️ Eliminar
                    </button>
                </div>
            </div>
        `).join('');
    }

    abrirModalNoticia(noticia = null) {
        const modal = document.getElementById('modal-noticia');
        const titulo = document.getElementById('modal-noticia-titulo');
        const form = document.getElementById('form-noticia');
        
        if (noticia) {
            titulo.textContent = 'Editar Noticia';
            this.llenarFormularioNoticia(noticia);
        } else {
            titulo.textContent = 'Nueva Noticia';
            form.reset();
            document.getElementById('noticia-imagen-preview').innerHTML = '';
            document.getElementById('noticia-fecha').valueAsDate = new Date();
        }
        
        modal.style.display = 'block';
    }

    llenarFormularioNoticia(noticia) {
        document.getElementById('noticia-id').value = noticia.id;
        document.getElementById('noticia-titulo').value = noticia.titulo;
        document.getElementById('noticia-fecha').value = noticia.fecha;
        document.getElementById('noticia-descripcion').value = noticia.descripcion;
        document.getElementById('noticia-enlace').value = noticia.enlace || '';
        document.getElementById('noticia-destacada').checked = noticia.destacada || false;

        // Preview de imagen existente
        const preview = document.getElementById('noticia-imagen-preview');
        if (noticia.imagen) {
            preview.innerHTML = `<img src="${noticia.imagen}" alt="Preview" style="max-width: 200px; border-radius: 4px;">`;
        }
    }

    async guardarNoticia(event) {
        event.preventDefault();
        
        const id = document.getElementById('noticia-id').value;
        const form = document.getElementById('form-noticia');
        const formData = new FormData(form);
        
        // Agregar campos adicionales al FormData
        if (!formData.get('destacada')) {
            formData.set('destacada', 'false');
        }

        try {
            let response;
            if (id) {
                // Actualizar noticia existente
                response = await fetch(`${this.API_BASE_URL}/noticias/${id}`, {
                    method: 'PUT',
                    body: formData
                });
            } else {
                // Crear nueva noticia
                response = await fetch(`${this.API_BASE_URL}/noticias`, {
                    method: 'POST',
                    body: formData
                });
            }

            const result = await response.json();

            if (result.success) {
                this.mostrarMensaje(
                    `Noticia ${id ? 'actualizada' : 'creada'} correctamente`, 
                    'success'
                );
                this.cerrarModal('modal-noticia');
                this.cargarNoticias();
            } else {
                throw new Error(result.error || 'Error desconocido');
            }
        } catch (error) {
            console.error('Error guardando noticia:', error);
            this.mostrarMensaje(`Error: ${error.message}`, 'error');
        }
    }

    async editarNoticia(id) {
        try {
            const response = await fetch(`${this.API_BASE_URL}/noticias/${id}`);
            const result = await response.json();

            if (result.success) {
                this.abrirModalNoticia(result.data);
            } else {
                throw new Error(result.error);
            }
        } catch (error) {
            console.error('Error cargando noticia:', error);
            this.mostrarMensaje(`Error cargando noticia: ${error.message}`, 'error');
        }
    }

    async eliminarNoticia(id) {
        if (!confirm('¿Está seguro de que desea eliminar esta noticia?')) {
            return;
        }

        try {
            const response = await fetch(`${this.API_BASE_URL}/noticias/${id}`, {
                method: 'DELETE'
            });
            
            const result = await response.json();

            if (result.success) {
                this.mostrarMensaje('Noticia eliminada correctamente', 'success');
                this.cargarNoticias();
            } else {
                throw new Error(result.error);
            }
        } catch (error) {
            console.error('Error eliminando noticia:', error);
            this.mostrarMensaje(`Error eliminando noticia: ${error.message}`, 'error');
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
        // Implementar sistema de mensajes (similar al de directivos)
        alert(`${tipo.toUpperCase()}: ${mensaje}`);
    }
}

// Inicializar cuando el DOM esté listo
let noticiasAdmin;
document.addEventListener('DOMContentLoaded', function() {
    noticiasAdmin = new NoticiasAdmin();
});