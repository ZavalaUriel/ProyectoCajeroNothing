🏧 Proyecto: Simulador de Cajero Automático (ATM)
Este proyecto es un simulador de un cajero automático (ATM) desarrollado con Nest.js y React. El sistema es capaz de procesar retiros tanto de cuentas locales (propias del banco) como de cuentas externas (interbancarias), implementando una comunicación HTTP real entre dos sistemas.

💻 Stack Tecnológico
Backend: Nest.js (TypeScript)

Frontend: React (TypeScript)

Base de Datos: SQL (Compatible con PostgreSQL/MySQL)

🏛️ Arquitectura y Patrones Implementados
El núcleo de este proyecto es la correcta implementación de patrones de diseño de software para garantizar un sistema desacoplado, mantenible y escalable.

Backend (Nest.js):

CQRS (Command Query Responsibility Segregation): Separa las operaciones de escritura (Comandos, como WithdrawCommand) de las de lectura (Queries).

DDD (Domain-Driven Design): Usa Entidades (como Account) y Value Objects (como CardNumber) que contienen la lógica de negocio.

DAO (Data Access Object) / Repository: Abstrae la lógica de acceso a la base de datos.

MVC (Model-View-Controller): Patrón nativo de Nest.js para manejar las peticiones HTTP.

Frontend (React):

MVVM (Model-View-ViewModel): Se implementa usando custom hooks de React (useAtmLogic) que actúan como el ViewModel, manejando el estado y la lógica de la vista.

MVP (Model-View-Presenter): El mismo hook puede interpretarse como un Presenter que orquesta la lógica y actualiza la Vista (el componente "tonto").

🔄 Flujo de Operación
El sistema primero valida si la tarjeta es local (ej. empieza con '4') o externa (ej. empieza con '5').

Cliente hace petición
      |
      v
¿Tarjeta externa?
(empieza con 5)
      |
  +---+---+
  |       |
 SÍ      NO
  |       |
  v       v
Externo  Local
🏦 Retiro Local (Tarjetas que empiezan con 4)
Cliente envía:

JSON

POST /api/account/withdraw
{
  "cardNumber": "4111111111111111",
  "amount": 100,
  "pin": "1234"
}
Controller (AccountController): Recibe la petición y valida el DTO.

ViewModel/Service (AccountViewModel): Valida la lógica de negocio y los formatos (Value Objects).

Service (WithdrawalService): Detecta que es una tarjeta local y llama a processInternalWithdrawal().

Validaciones en BD:

✅ Buscar cuenta por card_number.

✅ Validar PIN (hash).

✅ Verificar saldo de cuenta >= monto.

✅ Verificar saldo del ATM >= monto.

Transacción SQL:

SQL

-- Descontar de la cuenta del cliente
UPDATE accounts SET balance = balance - 100 WHERE id = X;

-- Descontar del efectivo del ATM
UPDATE atms SET balance = balance - 100 WHERE id = 1;
Respuesta:

JSON

{
  "success": true,
  "message": "Retiro exitoso de $100.00 MXN",
  "data": {
    "balance": 4900,
    "transactionId": "TXN-1699001234567",
    "isExternal": false
  }
}
🌐 Retiro Externo (Tarjetas que empiezan con 5)
Cliente envía:

JSON

POST /api/account/withdraw
{
  "cardNumber": "5111111111111111",
  "amount": 100,
  "pin": "4567"
}
Controller y ViewModel: Validan la petición.

Service (WithdrawalService): Detecta tarjeta externa y llama a processExternalWithdrawal().

Validación Local:

✅ Verificar saldo del ATM local >= monto.

Llamada HTTP al Banco Externo (Compañero):

TypeScript

// Se ejecuta una llamada real al servicio del compañero
POST http://ip-del-companero:3001/api/account/external-withdraw
{
  "cardNumber": "5111111111111111",
  "amount": 100,
  "pin": "4567"
}
El Banco Externo procesa: Valida PIN, saldo y descuenta de su base de datos.

Si el Banco Externo responde SUCCESS:

SQL

-- Solo se descuenta del ATM LOCAL
UPDATE atms SET balance = balance - 100 WHERE id = 1;
Si el Banco Externo responde ERROR (o no conecta):

❌ NO se descuenta dinero del ATM local.

❌ Se retorna el mensaje de error del banco externo al cliente.

Respuesta (Exitosa):

JSON

{
  "success": true,
  "message": "Retiro exitoso de $100.00 MXN (Banco externo)",
  "data": {
    "balance": 1900, // Saldo devuelto por el banco externo
    "transactionId": "EXT-TXN-1699001234567",
    "isExternal": true
  }
}
🔌 El Desafío: Conexión Interbancaria Real
Un requisito clave del proyecto es la comunicación real entre sistemas, no simulada.

⚠️ El Problema Inicial: Un Falso Positivo (Mockup)
Inicialmente, el servicio externo estaba "mockeado", es decir, simulaba una respuesta exitosa sin hacer una llamada HTTP real.

TypeScript

// ❌ CÓDIGO VIEJO (INCORRECTO)
async processWithdrawal(request) {
  try {
    // ⚠️ NO HACE LLAMADA HTTP REAL
    return {
      success: true,  // ⚠️ SIEMPRE SUCCESS
      message: 'Retiro procesado en banco externo',
      balance: 1000,  // ⚠️ BALANCE FAKE
    };
  } catch (error) {
    return { success: false, message: error.message };
  }
}
Consecuencias:

✅ Tu ATM descontaba dinero.

❌ El banco externo NUNCA recibía la petición.

❌ La cuenta del cliente en el otro banco NO se descontaba.

❌ El cliente recibía dinero "gratis".

✅ La Solución: Implementación de HTTP Client (Fetch)
Se implementó una llamada HTTP real usando fetch (o HttpService de Nest.js) para conectarse al endpoint del compañero.

TypeScript

// ✅ CÓDIGO NUEVO (CORRECTO)
async processWithdrawal(request) {
  try {
    console.log(`🌐 Intentando conectar con banco externo: ${this.externalBankUrl}`);
    
    // ✅ HACE LLAMADA HTTP REAL
    const response = await fetch(`${this.externalBankUrl}/api/account/external-withdraw`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      return {
        success: false,  // ✅ RETORNA ERROR SI FALLA
        message: errorData.message || `Error ${response.status}`,
      };
    }

    const data = await response.json();
    console.log(`✅ Respuesta del banco externo:`, data);

    // Solo si el banco externo tuvo éxito, se procede a descontar del ATM
    if(data.success) {
        // ...lógica para descontar del ATM local...
    }

    return {
      success: data.success || true,
      message: data.message || 'Retiro procesado',
      balance: data.data?.balance || data.balance,
    };
  } catch (error) {
    console.error(`❌ Error de conexión:`, error);
    return {
      success: false,  // ✅ RETORNA ERROR SI NO HAY CONEXIÓN
      message: `No se pudo conectar con el banco externo: ${error.message}`,
    };
  }
}
🔧 Configuración del Proyecto
1. Variables de Entorno (Backend)
Tu archivo .env (backend) debe contener la URL del servidor de tu compañero:

Bash

# URL del servidor Nest.js de tu compañero
EXTERNAL_BANK_URL=http://ip-de-tu-companero:3000

# O si están probando en la misma máquina:
# (Asumiendo que tú corres en el 3000 y él en el 3001)
EXTERNAL_BANK_URL=http://localhost:3001
2. Contrato de API (Para tu compañero)
Tu compañero debe exponer el siguiente endpoint para que tu sistema pueda llamarlo:

Endpoint: POST /api/account/external-withdraw

Request Body:

JSON

{
  "cardNumber": "5111111111111111",
  "amount": 100,
  "pin": "4567"
}
Response (Success):

JSON

{
  "success": true,
  "message": "Retiro exitoso",
  "data": {
    "balance": 1900
  }
}
Response (Error):

JSON

{
  "success": false,
  "message": "PIN incorrecto" 
  // o "Saldo insuficiente", etc.
}
🧪 Cómo Probar
Puedes usar curl o Postman para simular las peticiones del frontend.

Test 1: Retiro Local (Éxito)
No depende de la conexión externa.

Bash

curl -X POST http://localhost:3000/api/account/withdraw \
 -H "Content-Type: application/json" \
 -d '{"cardNumber":"4111111111111111","amount":100,"pin":"1234"}'
Test 2: Retiro Externo (Éxito - Compañero Conectado)
Requiere que el servidor de tu compañero esté corriendo y sea accesible.

Bash

curl -X POST http://localhost:3000/api/account/withdraw \
 -H "Content-Type: application/json" \
 -d '{"cardNumber":"5111111111111111","amount":100,"pin":"4567"}'
Test 3: Retiro Externo (Fallo - Compañero Desconectado)
Simula una falla de red o que el servidor del compañero está caído.

Bash

curl -X POST http://localhost:3000/api/account/withdraw \
 -H "Content-Type: application/json" \
 -d '{"cardNumber":"5111111111111111","amount":100,"pin":"4567"}'
Respuesta esperada:

JSON

{
  "success": false,
  "message": "No se pudo conectar con el banco externo: fetch failed"
}
Importante: En este caso, tu ATM NO debe descontar el dinero.

📊 Logs Esperados en Consola (Backend)
Al hacer un retiro externo, ahora deberías ver logs descriptivos:

// Al iniciar la llamada
🌐 Intentando conectar con banco externo: http://localhost:3001

// Si la llamada es exitosa
✅ Respuesta del banco externo: { success: true, message: 'Retiro exitoso', data: { balance: 1900 } }

// Si la llamada falla (ej. servidor apagado)
❌ Error de conexión: FetchError: request to http://localhost:3001/api/account/external-withdraw failed