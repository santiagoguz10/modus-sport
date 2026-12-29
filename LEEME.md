# Modus Sport

Tienda de camisetas y chaquetas con pedidos por WhatsApp y panel en `#admin`. JavaScript con módulos nativos, sin compilación: GitHub Pages publica estos archivos tal cual.

## Cómo está organizado

- `js/dominio/`: reglas del negocio (precios, estampado, cupones, mensaje). No conoce la pantalla ni la base de datos.
- `js/datos/`: de dónde salen los datos: `supabase.js` (real) y `demo.js` (muestra), con las mismas funciones.
- `js/tienda/` y `js/admin/`: pantallas del cliente y del panel. El panel solo se descarga al abrirlo.
- `js/ui/` y `css/`: utilidades visuales y estilos.
- `base-de-datos/`: cambios de la base de datos, en orden.

## Desarrollo

Pruebas: `npm test`. Para verla en local: `python3 -m http.server` y abre `http://localhost:8000`. Con `config.js` vacío funciona en modo de muestra.

## Instalarla desde cero

1. Crea un proyecto en Supabase y ejecuta los archivos de `base-de-datos/` en orden, en **SQL Editor**.
2. Crea tu usuario en **Authentication > Users** y dale permiso:

   ```sql
   insert into public.administradores (usuario) select id from auth.users where email = 'TU-CORREO';
   ```

3. Pon en `config.js` la URL del proyecto y la clave **publishable**. Nunca la **secret** ni **service_role**.

El cliente puede editar el mensaje de WhatsApp antes de enviarlo: confirma siempre el total, el estampado y el cupón contra el panel.
