# Skylight MCP

El conector `skylight-mcp` (stdio, con `npx`) carga dotenv desde el directorio en el que arranca. Si la contraseña no está en el entorno, no la encuentra.

1. Copia `env.example` a `.env` en esta carpeta.
2. Escribe `SKYLIGHT_PASSWORD` ahí. `chmod 600 .env`. No la pongas en `config.yaml` ni en el chat.
3. Arranca con `./run.sh`. El script entra en su propia carpeta, y si la variable viene vacía lee `.env`.
4. Si quien lo lanza está en otro directorio y ahí ya existe `.env`, el script crea un enlace simbólico de ese archivo hacia aquí. Así el proceso, ya parado en esta carpeta, lo ve.

La página sigue guardando su propia contraseña en las propiedades del script, por el formulario. Este `.env` es solo para el conector del asistente.

Si falta la contraseña, el síntoma y el arreglo están en [../PROBLEMAS.md](../PROBLEMAS.md).
