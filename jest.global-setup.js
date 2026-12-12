// Los tests corren con el reloj en UTC (como el emulador de Android) para que
// cualquier cálculo que dependa de la zona del teléfono falle acá y no en el celular.
module.exports = async () => {
  process.env.TZ = 'UTC';
};
