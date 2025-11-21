// Глобальные параметры конфигурации
import * as process from 'node:process';

export default () => ({
	port: process.env.PORT || 5000,
	secret_jwt: process.env.JWT_SECRET,
	expire_jwt: process.env.JWT_EXPIRE
});