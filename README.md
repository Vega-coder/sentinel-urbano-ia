# SENTINEL URBANO IA — Plataforma de Seguridad Urbana Inteligente

Demo web funcional e interactiva para gobiernos, alcaldías, gobernaciones, centros de comando unificado (C4/C5) y organismos de seguridad y emergencias.

> **Principio fundamental:** *Detectar, verificar, alertar, coordinar y proteger la vida humana.*

---

## Video Demostración Paso a Paso

El repositorio incluye el video editado y narrado en español (`public/video/sentinel-urbano-demo.mp4`) con capítulos interactivos, subtítulos sincronizados y comentarios explicativos en pantalla. También puedes reproducirlo directamente dentro de la aplicación web mediante el botón **Video Tour** (incluye capítulos clicables, comentarios sincronizados por marca de tiempo y salto directo a cada módulo en vivo).

---

## Módulos Implementados en la Demo

| Módulo | Alcance Funcional |
|---|---|
| **M01. Videovigilancia** | Gestión de cámaras IP, CCTV compatible, gubernamentales, privadas autorizadas y sensores IoT (RTSP, ONVIF, API REST, MQTT/TLS). |
| **M02. Motor de IA y Visión** | Simulación en vivo estilo YOLO con cajas delimitadoras, confianza estadística, modo térmico, máscara de anonimización y carga de video/imagen local. |
| **M03. Evaluación de Riesgos** | Clasificación en 4 niveles (**Verde, Amarillo, Naranja, Rojo**) separando explícitamente la confianza del modelo IA de la gravedad operativa. |
| **M04. Cartografía Geoespacial** | Mapa interactivo Leaflet/OpenStreetMap con capas de cámaras, incidentes, hospitales, policía, bomberos, puntos seguros, corredores de evacuación y recálculo de rutas ante **bloqueos viales**. |
| **M05. Alertas Inteligentes** | Distribución multicanal (Panel Web, App Móvil, Push, Correo, SMS, Webhook, API REST) con vista previa de payload JSON. |
| **M06. Interoperabilidad** | Matriz de perfiles, competencias legales, protocolos y endpoints para Policía, Bomberos, CRUE/Ambulancias, Defensa Civil, Tránsito, Gestión del Riesgo, Ejército y Alcaldía. |
| **M07. Centro de Comando C4** | Tablero unificado con KPIs en tiempo real, cola priorizada, simulador instantáneo de eventos IA y registro manual de incidentes. |
| **M08. Gestión de Incidentes** | Ciclo de vida completo de **10 fases** con verificación humana obligatoria, despacho de unidades, seguimiento y evaluación posterior. |
| **M09. Inteligencia Estadística** | Frecuencias horarias, estadísticas por zona, tasa de falsas alarmas, comparativo semestral y exportación de reportes CSV y HTML ejecutivos. |
| **M10. App Móvil Institucional** | Simulador móvil sincronizado en tiempo real con el Centro C4 para confirmar recepción, actualizar estado en sitio y enviar reportes de campo. |
| **M11. Asistente IA Operadores** | Consultas en lenguaje natural sobre incidentes activos, estadísticas, protocolos institucionales y redacción de informes preliminares (sin autonomía coercitiva). |
| **M12. Seguridad y Multigobierno** | Inicio con MFA, aislamiento por entidad territorial (Alcaldías/Gobernaciones), control RBAC y bitácora de auditoría inmutable. |

---

## Ejecución Local

```bash
npm install
npm run dev
```

Abre `http://localhost:5173` en tu navegador (código MFA de demostración prellenado: `482910`).

### Compilación de producción

```bash
npm run build
```
