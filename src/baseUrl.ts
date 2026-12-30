export const backendOrigin = window.location.hostname === 'localhost'
  ? 'http://localhost:8090'
  : 'https://financetracker-vgmc.onrender.com';
export const baseUrl = {apiUrl: backendOrigin + '/transactions'};
