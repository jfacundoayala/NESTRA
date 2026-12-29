type Both = readonly [string, string]

/** The words of the page, [Spanish, English]. The full list, with the names in the code, is docs/glossary.md. */
export const WORDS: readonly { title: Both; words: readonly { word: Both; means: Both }[] }[] = [
  {
    title: ['La compra', 'The order'],
    words: [
      { word: ['Compra en grupo', 'Group order'], means: ['La abre un comercio y se suman varias personas. Cada unidad puede costar menos cuando se venden más.', 'A shop opens it and several people join. Each unit can cost less when more are sold.'] },
      { word: ['Unidad', 'Unit'], means: ['Un material entero como lo vende el comercio. Puede ser una placa, un paño o una caja.', 'A whole material as the shop sells it. It can be a sheet, a length or a box.'] },
      { word: ['Mi compra', 'My order'], means: ['Tu parte de la compra en grupo desde el depósito hasta el retiro.', 'Your part of the group order from the deposit to the pickup.'] },
      { word: ['Cerrar la compra', 'Close the group order'], means: ['Fijar el precio final. Todos recuperan su dinero si no se llegó al mínimo.', 'Fix the final price. Everyone gets their money back if the group order did not reach the minimum.'] },
      { word: ['Árbitro', 'Arbiter'], means: ['Quien decide cuando avisás un problema. Solo puede pagar al comercio y al taller o devolverte el dinero.', 'Who decides when you report a problem. All they can do is either pay the shop and the workshop or give you your money back.'] },
    ],
  },
  {
    title: ['El material', 'The material'],
    words: [
      { word: ['Placa', 'Sheet'], means: ['Formato plano de material, como MDF o acrílico. Las medidas varían según el producto y el proveedor. En la demo usamos una placa de 1200 × 800 mm.', 'A flat format of a material such as MDF or acrylic. The size changes with the product and the supplier. The demo uses a sheet of 1200 × 800 mm.'] },
      { word: ['Corte', 'Cutting'], means: ['El taller divide el material según las medidas del plano para que retires tus piezas listas.', 'The workshop divides the material by the sizes of the plan so that you pick up your pieces ready.'] },
      { word: ['Placa compartida', 'Shared sheet'], means: ['Una placa de madera, cartón u otro material que se reparten de 2 a 6 personas. Cuenta para el pedido del grupo recién cuando todos sus lugares están pagos.', 'One sheet of wood, cardboard or another material that 2 to 6 people divide. It counts toward the group order only when all its spots are paid.'] },
      { word: ['Lugar', 'Spot'], means: ['Parte de una compra compartida que podés reservar. Puede tener una o varias piezas y está libre hasta que alguien deposita.', 'Part of a shared order that you can reserve. It can have one or several pieces and it is open until someone makes the deposit.'] },
      { word: ['Pieza', 'Piece'], means: ['Porción de material cortada a la medida que necesitás. En el planificador actual se ingresan piezas rectangulares.', 'A portion of material cut to the size you need. The current planner takes rectangular pieces.'] },
      { word: ['Sobrante', 'Leftover piece'], means: ['Material que quedó de otro trabajo y todavía sirve.', 'Material left over from another job that is still useful.'] },
      { word: ['Comercio y taller', 'Shop and workshop'], means: ['El comercio vende la placa. El taller la corta.', 'The shop sells the sheet. The workshop cuts it.'] },
    ],
  },
  {
    title: ['Las secciones', 'The sections'],
    words: [
      { word: ['Cortes', 'Cut'], means: ['Cortar a medida. Calculás cómo entran tus piezas en una placa.', 'Custom cuts. You plan how your pieces fit on a sheet.'] },
      { word: ['En grupo', 'Bulk'], means: ['Comprar en grupo. Varias personas piden juntas y el precio puede bajar.', 'Group orders. Several people order together and the price can drop.'] },
      { word: ['Explorar', 'Explore'], means: ['Encontrá retazos, lugares en placas compartidas y pedidos por volumen.', 'Find offcuts, spots on shared sheets and volume orders.'] },
      { word: ['Ideas', 'Inspire'], means: ['Ideas para crear. Ves qué se puede hacer con un material y cómo cortarlo.', 'Ideas to make. You see what can be made with a material and how to cut it.'] },
    ],
  },
  {
    title: ['El dinero', 'The money'],
    words: [
      { word: ['Depósito', 'Deposit'], means: ['Lo que ponés al sumarte. Es lo máximo que podés pagar.', 'What you put in when you join. It is the most you can pay.'] },
      { word: ['Precio final', 'Final price'], means: ['Es lo que pagás cuando se cierra la compra. Si depositaste de más, podés solicitar la diferencia desde tu compra.', 'It is what you pay once the order closes. If you deposited more, you can ask for the difference from your order.'] },
      { word: ['Servicio', 'Service fee'], means: ['En una venta NESTRA gana 4 % de quien compra y 4 % de quien vende o corta, solo si la compra se concreta. En un retazo que se regala quien lo retira paga 2 USDC y son enteros para NESTRA.', 'In a sale NESTRA earns 4% from the buyer and 4% from whoever sells or cuts, only when an order is paid. For an offcut that is given away whoever picks it up pays 2 USDC and all of it is for NESTRA.'] },
      { word: ['USDC', 'USDC'], means: ['Un dólar digital. Acá es de prueba y no tiene valor.', 'A digital dollar. Here it is a test version with no value.'] },
    ],
  },
  {
    title: ['Lo que hay detrás', 'Behind the page'],
    words: [
      { word: ['Stellar', 'Stellar'], means: ['La red pública donde queda anotado cada paso. Hoy usamos su red de prueba.', 'The public network where each step is recorded. Today we use its test network.'] },
      { word: ['Programa en Stellar', 'Program on Stellar'], means: ['El programa que administra los depósitos y aplica las reglas de la compra.', 'The program that manages the deposits and applies the rules of the order.'] },
      { word: ['Cuenta de Stellar', 'Stellar account'], means: ['La que abrís con tu huella o tu cara y sin contraseña.', 'The one you open with your fingerprint or face and no password.'] },
      { word: ['Agente de IA', 'AI agent'], means: ['Un programa que ya usás y que puede tomar un lugar por vos dentro del tope que vos le des.', 'A program you already use that can take a spot for you within the limit you give it.'] },
      { word: ['Simulación', 'Simulation'], means: ['Algo que pasa solo en tu navegador. No usa Stellar ni dinero.', 'Something that happens only in your browser. It uses no Stellar and no money.'] },
    ],
  },
]
