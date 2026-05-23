# Math Game App

Una aplicación de React Native para practicar operaciones matemáticas con diferentes modos de juego y niveles de dificultad.

## 🚀 Características

- **Múltiples modos de juego**: Clásico, Cronometrado, Supervivencia y Desafío
- **Dificultades**: Fácil, Medio y Difícil
- **Operaciones**: Suma, Resta, Multiplicación, División y Mixtas
- **Sistema de puntuación** y rachas
- **Estadísticas detalladas** del progreso
- **Perfil de usuario** con niveles y logros
- **Configuración personalizable**
- **Almacenamiento local** para datos offline

## 📋 Requisitos

- Node.js >= 16
- React Native CLI
- Android Studio (para desarrollo Android)
- Xcode (para desarrollo iOS en macOS)

## 🛠️ Instalación

1. **Clona el repositorio:**
   ```bash
   git clone <repository-url>
   cd MathGameApp
   ```

2. **Instala las dependencias:**
   ```bash
   npm install
   ```

3. **Instala las dependencias de iOS (solo macOS):**
   ```bash
   cd ios && pod install && cd ..
   ```

## 🚀 Ejecución

### Android
```bash
npm run android
```

### iOS
```bash
npm run ios
```

### Desarrollo
```bash
npm start
```

## 📁 Estructura del Proyecto

```
MathGameApp/
├── src/
│   ├── components/     # Componentes reutilizables
│   ├── screens/        # Pantallas de la aplicación
│   │   ├── HomeScreen.tsx
│   │   ├── GameScreen.tsx
│   │   ├── StatsScreen.tsx
│   │   ├── SettingsScreen.tsx
│   │   └── ProfileScreen.tsx
│   ├── navigation/     # Configuración de navegación
│   ├── contexts/       # Context API para estado global
│   ├── utils/          # Utilidades y helpers
│   ├── types/          # Definiciones de TypeScript
│   ├── constants/      # Constantes de la aplicación
│   └── assets/         # Imágenes y recursos
├── android/            # Configuración Android
├── ios/               # Configuración iOS
├── App.tsx           # Punto de entrada
├── index.js          # Registro de la aplicación
├── package.json      # Dependencias
├── tsconfig.json     # Configuración TypeScript
├── metro.config.js   # Configuración Metro bundler
└── babel.config.js   # Configuración Babel
```

## 🎮 Modos de Juego

### 🎯 Clásico
Resuelve operaciones sin límite de tiempo. Ideal para practicar con calma.

### ⏱️ Cronometrado
Resuelve tantas operaciones como puedas en 60 segundos. ¡Cada respuesta correcta cuenta!

### 🔥 Supervivencia
El tiempo se reduce con cada respuesta correcta. ¿Cuánto tiempo puedes sobrevivir?

### 🏆 Desafío
10 operaciones consecutivas sin errores. Una oportunidad para demostrar tu precisión.

## 🔧 Configuración

La aplicación incluye opciones personalizables:

- **Sonidos**: Activa/desactiva efectos de sonido
- **Música**: Música de fondo
- **Vibración**: Retroalimentación háptica
- **Operaciones**: Selecciona qué operaciones practicar
- **Temporizador**: Mostrar/ocultar temporizador

## 📊 Estadísticas

Rastrea tu progreso con estadísticas detalladas:

- Juegos totales jugados
- Precisión general
- Mejor racha conseguida
- Tiempo promedio por operación
- Estadísticas por modo de juego
- Estadísticas por dificultad
- Estadísticas por operación

## 🏆 Sistema de Niveles

- Gana experiencia con cada juego completado
- Sube de nivel y desbloquea logros
- Mejora tu precisión para ganar más puntos

## 🛠️ Tecnologías Utilizadas

- **React Native**: Framework principal
- **TypeScript**: Tipado estático
- **React Navigation**: Navegación entre pantallas
- **AsyncStorage**: Almacenamiento local
- **Context API**: Gestión de estado global
- **React Native Vector Icons**: Iconos

## 📝 Scripts Disponibles

- `npm run android`: Ejecutar en Android
- `npm run ios`: Ejecutar en iOS
- `npm start`: Iniciar Metro bundler
- `npm run lint`: Ejecutar ESLint
- `npm test`: Ejecutar tests
- `npm run typecheck`: Verificar tipos TypeScript

## 🤝 Contribuir

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📄 Licencia

Este proyecto está bajo la Licencia MIT - ver el archivo [LICENSE](LICENSE) para más detalles.

## 📞 Contacto

Si tienes preguntas o sugerencias, no dudes en contactarme.

---

¡Diviértete practicando matemáticas! 🧮✨