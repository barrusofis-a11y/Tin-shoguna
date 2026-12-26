// Поштові скриньки для ходів: безкоштовні публічні MQTT-сервери. Гра працює, поки доступний хоч один.
// Свій сервер додається рядком { url: 'wss://…', username: '…', password: '…' } (ці дані побачать усі, хто відкриє код).
const BROKERS = window.TEST_BROKERS || [
  { url: 'wss://broker.emqx.io:8084/mqtt' },
  { url: 'wss://broker.hivemq.com:8884/mqtt' },
  { url: 'wss://mqtt.eclipseprojects.io:443/mqtt' },
];
