-- Dados iniciais do Maker Shop
USE maker_shop;

-- Limpa dados anteriores (mantém idempotente para re-execução)
SET FOREIGN_KEY_CHECKS = 0;
TRUNCATE TABLE order_items;
TRUNCATE TABLE orders;
TRUNCATE TABLE products;
TRUNCATE TABLE categories;
SET FOREIGN_KEY_CHECKS = 1;

INSERT INTO categories (name, slug) VALUES
  ('Microcontroladores', 'microcontroladores'),
  ('ESP / Wi-Fi',        'esp'),
  ('Arduino',            'arduino'),
  ('LoRa & IoT',         'lora-iot'),
  ('Sensores',           'sensores'),
  ('Kits Maker',         'kits'),
  ('Componentes & Acessórios', 'acessorios');

INSERT INTO products (sku, name, description, category_id, price, stock) VALUES
  ('ESP-32-DEVKIT', 'ESP32 DevKit V1', 'Microcontrolador dual-core com Wi-Fi e Bluetooth, 30 pinos. O queridinho dos projetos IoT.', (SELECT id FROM categories WHERE slug='esp'), 39.90, 120),
  ('ESP-32-CAM', 'ESP32-CAM', 'ESP32 com câmera OV2640 e slot microSD. Streaming de vídeo e visão computacional embarcada.', (SELECT id FROM categories WHERE slug='esp'), 49.90, 60),
  ('ESP-8266-NODEMCU', 'ESP8266 NodeMCU', 'Placa Wi-Fi compacta e barata, ideal para automação residencial e sensores conectados.', (SELECT id FROM categories WHERE slug='esp'), 27.90, 95),
  ('ESP-32-C3-MINI', 'ESP32-C3 Super Mini', 'RISC-V single-core com Wi-Fi e BLE 5.0 em formato minúsculo. Cabe em qualquer projeto.', (SELECT id FROM categories WHERE slug='esp'), 22.90, 80),

  ('ARD-UNO-R3', 'Arduino Uno R3', 'A placa clássica para aprender eletrônica e programação. ATmega328P, 14 I/O digitais.', (SELECT id FROM categories WHERE slug='arduino'), 89.90, 70),
  ('ARD-NANO', 'Arduino Nano', 'Mesmo poder do Uno em formato breadboard-friendly. Perfeito para projetos compactos.', (SELECT id FROM categories WHERE slug='arduino'), 34.90, 110),
  ('ARD-MEGA-2560', 'Arduino Mega 2560', '54 pinos digitais e 16 entradas analógicas. Para projetos que pedem muitos periféricos.', (SELECT id FROM categories WHERE slug='arduino'), 159.90, 35),

  ('RPI-PICO-W', 'Raspberry Pi Pico W', 'Microcontrolador RP2040 com Wi-Fi. Programável em MicroPython ou C/C++.', (SELECT id FROM categories WHERE slug='microcontroladores'), 45.00, 90),
  ('STM32-BLUEPILL', 'STM32 Blue Pill', 'ARM Cortex-M3 de 72 MHz. Muito desempenho por um preço baixo para quem quer ir além.', (SELECT id FROM categories WHERE slug='microcontroladores'), 29.90, 50),
  ('ATTINY85', 'ATtiny85', 'Microcontrolador AVR minúsculo de 8 pinos. Ótimo para projetos vestíveis e wearables.', (SELECT id FROM categories WHERE slug='microcontroladores'), 12.90, 140),

  ('LORA-SX1278-433', 'Módulo LoRa SX1278 433 MHz', 'Comunicação de longo alcance e baixo consumo. Ideal para telemetria e sensoriamento remoto.', (SELECT id FROM categories WHERE slug='lora-iot'), 39.90, 65),
  ('HELTEC-LORA32-V3', 'Heltec WiFi LoRa 32 V3', 'ESP32-S3 + LoRa SX1262 + display OLED integrado. Estação completa de IoT em uma placa.', (SELECT id FROM categories WHERE slug='lora-iot'), 169.90, 25),
  ('ANT-915-SMA', 'Antena 915 MHz SMA', 'Antena helicoidal para módulos LoRa na faixa de 915 MHz (Brasil/Anatel).', (SELECT id FROM categories WHERE slug='lora-iot'), 19.90, 120),

  ('SEN-DHT22', 'Sensor DHT22', 'Sensor digital de temperatura e umidade com boa precisão. Saída de um fio.', (SELECT id FROM categories WHERE slug='sensores'), 24.90, 130),
  ('SEN-HCSR04', 'Sensor Ultrassônico HC-SR04', 'Medição de distância de 2 cm a 4 m. Clássico para robôs e detecção de obstáculos.', (SELECT id FROM categories WHERE slug='sensores'), 9.90, 200),
  ('SEN-MPU6050', 'Giroscópio + Acelerômetro MPU6050', 'IMU de 6 eixos via I2C. Estabilização, drones e detecção de movimento.', (SELECT id FROM categories WHERE slug='sensores'), 14.90, 150),
  ('SEN-PIR-HCSR501', 'Sensor de Presença PIR HC-SR501', 'Detector de movimento infravermelho com sensibilidade e tempo ajustáveis.', (SELECT id FROM categories WHERE slug='sensores'), 11.90, 160),
  ('SEN-BME280', 'Sensor BME280', 'Pressão, temperatura e umidade em um único módulo I2C/SPI. Estações meteorológicas.', (SELECT id FROM categories WHERE slug='sensores'), 29.90, 85),

  ('KIT-INICIANTE-ARD', 'Kit Iniciante Arduino (37 em 1)', 'Placa, jumpers, LEDs, sensores, display e mais. Tudo para o primeiro projeto.', (SELECT id FROM categories WHERE slug='kits'), 199.90, 40),
  ('KIT-ESTACAO-IOT', 'Kit Estação Meteorológica IoT', 'ESP32, BME280, display OLED e código de exemplo para publicar dados na nuvem.', (SELECT id FROM categories WHERE slug='kits'), 289.90, 20),

  ('ACC-PROTOBOARD-830', 'Protoboard 830 pontos', 'Matriz de contato para montar circuitos sem solda. Base de qualquer bancada.', (SELECT id FROM categories WHERE slug='acessorios'), 17.90, 180),
  ('ACC-JUMPERS-MM40', 'Jumpers Macho-Macho (40 un.)', 'Cabos coloridos de 20 cm para conexões na protoboard.', (SELECT id FROM categories WHERE slug='acessorios'), 9.90, 220),
  ('ACC-FONTE-5V2A', 'Fonte 5V 2A', 'Fonte chaveada estável para alimentar placas e periféricos com folga de corrente.', (SELECT id FROM categories WHERE slug='acessorios'), 24.90, 75);
