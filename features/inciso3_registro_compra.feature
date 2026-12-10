# Pasos en espanol; palabras clave Gherkin como en clases (compatibles con Allure).
@inciso3 @compra @registro
Feature: Inciso 3 - Registro y compra de un cliente nuevo
  # Se cuentan solo fechas habilitadas del calendario, incluida la primera.
  Scenario: Registrar un cliente Cliente y confirmar su compra con entrega a 3 días
    Given que la tienda está en la pantalla de ingreso con datos iniciales
    When registro un usuario nuevo con nombre "Ana Prueba Final", alias base "examenqa", correo base "examen@correo.test", contraseña "Tienda123!" y tipo "Cliente"
    And ingreso con el usuario recién registrado
    Then debo acceder al catálogo de productos
    When consulto la ficha del producto "PR003"
    And agrego 1 unidades del producto al carrito
    And voy al carrito de compra
    Then el carrito debe contener el producto elegido y su cantidad
    When continúo con el pedido
    And completo los datos ficticios de entrega en la zona "Villa Aurora"
    And selecciono la entrega para dentro de 3 días
    And confirmo el pedido
    Then debo ver el pedido pendiente con la fecha, cantidad y total seleccionados
