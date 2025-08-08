# 📸 Instagram Slider SaaS

Aplicación Node.js + Express que muestra una **galería de posts de Instagram** en `/gallery` usando la API de Instagram Graph y un **token de larga duración** que se renueva automáticamente.

---

## 🚀 Características

- Obtiene los últimos posts de tu cuenta de Instagram.
- Token de larga duración (60 días) renovado automáticamente cada 45 días.
- Vista en `/gallery` lista para incrustar en cualquier web vía `<iframe>`.
- Servidor Express con endpoints organizados.
- Compatible con despliegues locales y en producción (Vercel, Render, etc.).
- Crea en la raiz un fichero .env con el contenido:

```bash

PORT=3000
IG_USER_ID=xxxxxx    # p.ej. 17841476517949422
IG_ACCESS_TOKEN=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
# Para renovar automáticamente (opcional)
FB_APP_ID=xxxxxxxxxxxx
FB_APP_SECRET=xxxxxxxxxxxxxxxxxxxxxxxx
```

---

## 📦 Requisitos

- Node.js >= 16
- Una cuenta de Instagram Business o Creator vinculada a Facebook.
- Una App de Facebook configurada para acceder a la API de Instagram Graph.
- **Token de larga duración** (IG Long-Lived Access Token).

---

## 🔧 Instalación

1. Clonar este repositorio:
   ```bash
   git clone https://github.com/usuario/instagram-slider-saas.git
   cd instagram-slider-saas
