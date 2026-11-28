# Migración de Crop

La referencia funcional es `src/app/crop` en Angular. El destino Vue es `src/crop` y mantiene las URLs públicas bajo `/crop-health`. Los contratos se contrastaron con los controladores del contexto `Crop` en .NET.

| Referencia Angular | Equivalente Vue | Estado | Acción pendiente |
| --- | --- | --- | --- |
| `crop.routes.ts` y `presentation/views/advisor-plots` | `crop.routes.js` y `presentation/views/advisor-plots` | Parcial. La estructura y los roles de entrada están alineados. | Comprobar navegación y datos con asignaciones reales. |
| `presentation/views/diagnosis-inbox` y `pest-report-form` | `presentation/views/diagnosis-inbox` y `pest-report-form` | Parcial. Existen las pantallas y el cliente .NET para alta, consulta y borrado de reportes. | Verificar los estados y las restricciones con cuentas locales. |
| `presentation/views/farmer-case`, `field-inspections`, `prescription-form` y `prescriptions` | Carpetas de vistas con los mismos nombres y `application/crop.store.js` | Parcial. Enlaces del caso, selección restringida al reporte, confirmación de aplicación y actualización con la respuesta HTTP. | Validar el recorrido completo y su persistencia con MySQL local. |
| `presentation/views/crop-health` e importación por fechas | `presentation/views/crop-health` y `presentation/components/satellite-import` | Parcial. .NET expone `GET /satellite-observations` y `POST /satellite-observations/import`. | Probar con una parcela enlazada a AgroMonitoring y un intervalo con datos. |
| `satellite-imagery.store.ts`, capa de teselas e importación de última captura | `application/satellite-imagery.store.js`, `infrastructure/satellite-index-tile-layer.js` y mapa Leaflet | Sin soporte backend para metadatos, teselas NDVI/NDWI y selección automática del archivo. La capa queda desactivada por defecto. | Habilitar la capa después de que .NET exponga el contrato. |
| `presentation/views/agricultural-alerts` y boletines | `presentation/views/agricultural-alerts` y `presentation/components/regional-bulletins` | Parcial. .NET expone lectura de alertas y pronósticos y lectura/publicación de boletines. | Comprobar publicación y lecturas regionales. La importación de pronósticos carece de endpoint en .NET. |

El control de permisos en Vue se basa en el participante y el reporte visible. Al revisar el código .NET, la ruta de aplicación requiere autenticación global, pero `RegisterApplicationAsync` recibe solo el ID de la prescripción y no comprueba la identidad del productor. La restricción necesita confirmación y una decisión en el backend antes de dar por validada la autorización del flujo.
