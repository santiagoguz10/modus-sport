# Modus Sport: cómo ponerla en línea

1. Crea una cuenta y un proyecto en supabase.com.
2. En **SQL Editor**, pega y ejecuta todo `base-de-datos.sql`.
3. En **Authentication > Users**, crea tu usuario con correo y contraseña. Luego, en SQL Editor, ejecuta esto con tu correo:

   ```sql
   insert into public.administradores (usuario) select id from auth.users where email = 'TU-CORREO';
   ```

4. Copia la URL del proyecto y la clave **publishable** (o **anon**) en `config.js`. Nunca uses ahí la clave **secret** ni **service_role**.
5. Sube todos los archivos de esta carpeta a tu hosting (por ejemplo, GitHub Pages).
6. Entra al panel agregando `#admin` a la dirección de la página.

El cliente puede editar el mensaje de WhatsApp antes de enviarlo: confirma siempre el total contra el panel.
