// --- Semáforo con Arduino ---
// Rojo = 2 | Amarillo = 3 | Verde = 4
// Focos controlados con teclado: 5=Q, 6=W, 7=E
// Foco IR: pin 8 | Control toggle con tecla R

const int rojo = 2;
const int amarillo = 3;
const int verde = 4;

// Pines y teclas de los focos normales
const int focos[] = {5, 6, 7, 8};
const char teclas[] = {'q', 'w', 'e', 'r'};
bool focosEncendidos[] = {true, true, true, true};

// Foco controlado por IR
const int pinIR = 9;      // Pin del sensor IR
const int focoIR = 10;     // Pin del foco que responde al IR
bool focoIREncendido = true; // Por defecto encendido
bool modoIR = false;        // Si true, el foco responde al IR

// Semáforo tiempos
const int tiempoVerde = 5000;
const int tiempoSolapado = 500;
const int tiempoAmarillo = 3000;
const int tiempoRojo = 3500;
const int pausa = 500;

// Variables de control de semáforo
unsigned long tiempoAnterior = 0;
int estadoSemaforo = 0; // 0=verde,1=amarillo,2=rojo

void setup() {
  pinMode(rojo, OUTPUT);
  pinMode(amarillo, OUTPUT);
  pinMode(verde, OUTPUT);

  for (int i = 0; i < 4; i++) {
    pinMode(focos[i], OUTPUT);
    digitalWrite(focos[i], HIGH); // Por defecto encendidos
  }

  pinMode(pinIR, INPUT);
  pinMode(focoIR, OUTPUT);
  digitalWrite(focoIR, HIGH); // Foco IR encendido por defecto

  Serial.begin(9600);
  Serial.println("Presiona Q, W, E para focos, R para toggle IR");
}

void loop() {
  // --- Lectura teclado ---
  while (Serial.available() > 0) {
    char tecla = Serial.read();

    // Focos normales
    for (int i = 0; i < 4; i++) {
      if (tecla == teclas[i] || tecla == toupper(teclas[i])) {
        focosEncendidos[i] = !focosEncendidos[i];
        digitalWrite(focos[i], focosEncendidos[i] ? HIGH : LOW);
        Serial.print("Foco ");
        Serial.print(i + 1);
        Serial.print(" (");
        Serial.print(teclas[i]);
        Serial.print(") ahora: ");
        Serial.println(focosEncendidos[i] ? "ENCENDIDO" : "APAGADO");
      }
    }

    // Toggle modo IR
    if (tecla == 't' || tecla == 'T') {
      modoIR = !modoIR;
      if (!modoIR) { // Desactivar IR → foco siempre encendido
        digitalWrite(focoIR, HIGH);
        Serial.println("Foco IR fijo ENCENDIDO");
      } else {
        Serial.println("Foco IR ahora responde al sensor IR");
      }
    }
  }

  // --- Lectura sensor IR si está activo ---
  if (modoIR) {
    int estadoIR = digitalRead(pinIR);
    // Si el sensor detecta algo, enciende el foco; si no, apágalo
    digitalWrite(focoIR, estadoIR == LOW ? HIGH : LOW);
  }

  // --- Semáforo sin delay ---
  unsigned long tiempoActual = millis();
  switch (estadoSemaforo) {
    case 0: // Verde
      digitalWrite(verde, HIGH);
      digitalWrite(amarillo, LOW);
      digitalWrite(rojo, LOW);
      if (tiempoActual - tiempoAnterior >= tiempoVerde - tiempoSolapado) {
        estadoSemaforo = 1;
        tiempoAnterior = tiempoActual;
      }
      break;

    case 1: // Verde + amarillo
      digitalWrite(amarillo, HIGH);
      if (tiempoActual - tiempoAnterior >= tiempoSolapado) {
        digitalWrite(verde, LOW);
        estadoSemaforo = 2; // Amarillo solo
        tiempoAnterior = tiempoActual;
      }
      break;

    case 2: // Rojo
      digitalWrite(verde, LOW);
      digitalWrite(amarillo, LOW);
      digitalWrite(rojo, HIGH);
      if (tiempoActual - tiempoAnterior >= tiempoRojo) {
        estadoSemaforo = 0;
        tiempoAnterior = tiempoActual;
      }
      break;
  }
}
