# Pasos en espanol; palabras clave Gherkin como en clases (compatibles con Allure).
@inciso2 @compra @cliente_existente
Feature: Inciso 2 - Compra de un cliente existente con entrega a cinco días
  Scenario: Confirmar 1 unidad del producto PR003 con entrega a 5 días
    Given que la tienda está en la pantalla de ingreso con datos iniciales
    When ingreso con el usuario "cnueva" y la contraseña "Tienda123!"
    Then debo acceder al catálogo de productos
    When consulto la ficha del producto "PR003"
    And agrego 1 unidades del producto al carrito
    And voy al carrito de compra
    Then el carrito debe contener el producto elegido y su cantidad
    When continúo con el pedido
    And completo los datos ficticios de entrega en la zona "Villa Aurora"
    And selecciono la entrega para dentro de 5 días
    And confirmo el pedido
    Then debo ver el pedido pendiente con la fecha, cantidad y total seleccionados
