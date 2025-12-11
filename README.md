:tachuela_redonda: CeliRadar – README
Bienvenido al README del proyecto CeliRadar, una aplicación web creada para acompañar a personas celíacas y facilitar su vida diaria mediante información confiable, accesible y actualizada.
:pieza_de_puzle: ¿Qué es CeliRadar?
CeliRadar es una app que permite:
Encontrar tiendas, cafés y restaurantes sin TACC en un mapa interactivo.
Acceder a recetas sin gluten, clasificadas por categorías.
Que usuarios suscritos puedan agregar, editar y eliminar sus propias recetas.
Consultar consejos y guías sobre cocina sin TACC.
Dejar comentarios en los comercios.
Está pensada para ayudar a personas celíacas a encontrar opciones seguras y a cocinar sin gluten con tranquilidad.
:cohete: Funcionalidades principales
:candado_cerrado_con_llave: Autenticación y Suscripción
Registro e inicio de sesión.
Validación de email.
Acceso al mapa para todos.
Acceso a recetas y comentarios solo para suscriptores.
:mapamundi: Mapa interactivo
Implementado con Leaflet.
Muestra comercios sin TACC (tiendas, bares, restaurantes).
Cada marcador contiene descripción, fotos y comentarios.
:ensalada_verde: Recetas sin TACC
Accesibles solo para usuarios suscritos.
Clasificadas por categorías:
Panes
Pastas
Tortas y dulces
Masas
Carrusel visual para elegir categoría.
Recetas subidas por usuarios incluyen el nombre del suscriptor.
Cada usuario puede editar solo sus recetas.
:iphone: Interfaz general
Responsive.
Menú para navegación.
Logo de la app.
Estética simple y limpia.
:ladrillos: Tecnologías utilizadas
Frontend: React (Vite), HTML, CSS, JavaScript
Backend: NestJS
Base de datos: MySQL (Clever Cloud)
Despliegue Backend: Render
Despliegue Frontend: Firebase
Mapas: Leaflet
:antena_de_satélite: Links importantes
:globo_terráqueo_con_meridianos: Web
:apuntando_hacia_la_derecha: URL del sitio: https://celiradar.web.app
:ordenador: Repositorios
Frontend: https://github.com/Yamilaetche/CeliRadar-FrontEnd
Backend: https://github.com/SilvanaSarmiento/Celiradar-BackEnd
:carpeta_abierta: Carpeta de Drive del Proyecto
https://drive.google.com/drive/u/0/folders/1xE67JhvIWYzztYsy07uSido1qEz7nVgO
:ordenador: Jira
https://yamietche2025.atlassian.net/jira/software/projects/SCRUM/issues?jql=project%20%3D%20%22SCRUM%22%20ORDER%20BY%20created%20DESC
:ordenador: Figma
https://www.figma.com/design/bYRizCMyZw13JxM8k2NX2p/CeliRadar?node-id=5-2&p=f&t=8x8ookphMFsRNcDG-0
:engranaje: Instalación y ejecución local
1. Clonar repositorios
git clone <url-frontend>
git clone <url-backend>
2. Instalar dependencias
Frontend
cd frontend
npm install
npm run dev
Backend
cd backend
npm install
npm run start:dev
_________________________________________________________________________
:chincheta: Estructura del Proyecto (Frontend)
src/components: componentes reutilizables
src/pages: páginas principales
src/context: autenticación y estado global
:chincheta: Estructura del Proyecto (Backend)
src/modules: módulos de NestJS
src/controllers: controladores
src/services: lógica del negocio
src/entities: entidades TypeORM
:tubo_de_ensayo: Próximas mejoras
Agregar reseñas con estrellas.
Incluir filtros avanzados en el mapa.
Agregar panel de administración.
Mejorar la edición de perfil.
Agregar productos para otras condiciones como diabetes, o distintas intolerancias
:siluetas_de_bustos: Equipo de desarrollo
Yamila Etchegaray
Silvana Sarmiento
Natalia Mansilla
Gracias por acompañarnos en este proyecto :corazón:
id.atlassian.com
Log in with Atlassian account
Log in to Jira, Confluence, and all other Atlassian Cloud products here. Not an Atlassian user? Sign up for free.
