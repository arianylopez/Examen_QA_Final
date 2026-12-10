# Pasos en espanol; palabras clave Gherkin como en clases (compatibles con Allure).
@inciso2 @compra @cliente_existente
Feature: Inciso 2 - Compra de un cliente existente con entrega a cinco días
  Scenario Outline: Confirmar <cantidad> unidad del producto <producto> con entrega a <dias> días
    Given que la tienda está en la pantalla de ingreso con datos iniciales
    When ingreso con el usuario "<usuario>" y la contraseña "<clave>"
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
      | usuario | clave      | producto | cantidad | dias | zona         |
      | cnueva  | Tienda123! | PR003    | 1        | 5    | Villa Aurora |
