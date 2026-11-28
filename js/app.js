// Manejo del formulario de Login
const formLogin = document.getElementById('form-login');

if (formLogin) {
  formLogin.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    // 1. Validar correo y contraseña en la tabla 'usuarios'
    const { data: usuario, error } = await _supabase
      .from('usuarios')
      .select('*')
      .eq('email', email)
      .eq('password', password)
      .single();

    if (error || !usuario) {
      alert('Correo o contraseña incorrectos');
      return;
    }

    // 2. Guardar sesión activa en el navegador
    localStorage.setItem('usuario_actual', JSON.stringify(usuario));

    // 3. Redirigir según el ROL
    if (usuario.rol === 'admin') {
      window.location.href = 'admin.html';
    } else {
      window.location.href = 'tienda.html';
    }
  });
}