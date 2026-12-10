# Pasos en espanol; palabras clave Gherkin como en clases (compatibles con Allure).
@inciso3 @compra @registro
Feature: Inciso 3 - Registro y compra de un cliente nuevo
  # Se cuentan solo fechas habilitadas del calendario, incluida la primera.
  Scenario Outline: Registrar un cliente <tipo> y confirmar su compra con entrega a <dias> días
    Given que la tienda está en la pantalla de ingreso con datos iniciales
    When registro un usuario nuevo con nombre "<nombre>", alias base "<alias>", correo base "<correo>", contraseña "<clave>" y tipo "<tipo>"
    And ingreso con el usuario recién registrado
    Then debo acceder al catálogo de productos
    When consulto la ficha del producto "<producto>"
    And agrego <cantidad> unidades del producto al carrito
    And voy al carrito de compra
    Then el carrito debe contener el producto elegido y su cantidad
    When continúo con el pedido
    And completo los datos ficticios de entrega en la zona "<zona>"
    And selecciono la entrega para dentro de <dias> días
    And confirmo el pedido
    Then debo ver el pedido pendiente con la fecha, cantidad y total seleccionados

    Examples:
      | nombre           | alias    | correo             | clave      | tipo    | producto | cantidad | dias | zona         |
      | Ana Prueba Final | examenqa | examen@correo.test | Tienda123! | Cliente | PR003    | 1        | 3    | Villa Aurora |
