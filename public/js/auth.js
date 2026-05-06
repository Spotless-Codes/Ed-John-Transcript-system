// public/js/auth.js
function authSave(token, user){
  localStorage.setItem('token', token);
  localStorage.setItem('user', JSON.stringify(user));
}
function authGetUser(){
  const raw = localStorage.getItem('user');
  return raw ? JSON.parse(raw) : null;
}
function authLogout(){
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  location = '/login.html';
}