/** The demo and what the judges see: the last spot, the run, the attempts to cheat. As [Spanish, English]. */
export const JUDGE = {
  pathFor: ['¿Para quién es?', 'Who is it for?'],
  pathForText: [
    'Estudiantes, talleres, artistas independientes, autodidactas, emprendedores y pymes. Queremos empezar por estudiantes de diseño y arquitectura de Resistencia.',
    'Students, workshops, independent artists, self-taught makers, entrepreneurs and small businesses. We want to start with design and architecture students in Resistencia, Argentina.',
  ],
  /** Next to the deposit. Who holds it, and what happens if nobody else comes. */
  pathSafe: ['Tu dinero lo guarda un contrato, no NESTRA. Si no se completa a tiempo, podés pedir la devolución de los {deposit}.', 'A contract holds your money, not NESTRA. If it does not fill up in time, you can ask for the {deposit} back.'],
  pathSafeSim: ['En Stellar tu dinero lo guardaría un contrato, no NESTRA. Si no se completara a tiempo, podrías pedir la devolución de los {deposit}.', 'On Stellar a contract would hold your money, not NESTRA. If it did not fill up in time, you could ask for the {deposit} back.'],
  /** What her piece costs is read first, and then against what. The step per sheet is the reason and goes with the counter. */
  pathPiece: ['Tu pieza ya cortada', 'Your piece, already cut'],
  pathBoard: ['MDF 3 mm / 1200 × 800 mm', 'MDF 3 mm / 1200 × 800 mm'],
  pathDeposit: ['Depositás', 'You deposit'],
  pathBack: ['Podés recuperar si se completa', 'You can get back if it fills up'],
  // What opens on request
  pathWhy: ['Por qué baja el precio', 'Why the price drops'],
  pathTerm: ['Plazos y devolución', 'Deadlines and refund'],
  pathTrip: ['Espera, distancia y tu viaje', 'Wait, distance and your trip'],
  pathTripMine: ['Sumar mi viaje', 'Add my trip'],
  pathLook: ['Mirá el material de cerca', 'Look at the material up close'],
  pathCheat: ['Cómo se revisa cada trampa', 'How each attempt is checked'],
  // The page of the judges
  pathOwn: ['Probalo vos', 'Try it yourself'],
  pathParts: ['Por qué existe NESTRA', 'Why NESTRA exists'],
  pathCase: ['El caso real', 'The real case'],
  pathSaving: ['El ahorro', 'The saving'],
  pathGains: ['Lo que ganás', 'What you gain'],
  pathAsked: ['Lo que respondieron', 'What they answered'],
  pathAskedMaterial: ['Material', 'Material'],
  pathAskedBought: ['Compra', 'Purchase'],
  pathAskedLeft: ['Sobrante', 'Leftover'],
  pathMdf: ['MDF', 'MDF'],
  pathMdfBought: ['Tuvo que comprar la placa completa', 'Had to buy the whole board'],
  pathMdfLeft: ['Está en su casa sin uso', 'It is at home with no use'],
  pathCardboard: ['Cartón gris', 'Gray cardboard'],
  pathCardboardBought: ['Compra de más por si se equivoca', 'Buys extra in case of mistakes'],
  pathCardboardLeft: ['Tiró lo chico y guarda lo grande', 'Small pieces thrown away, large ones kept'],
  pathPlastic: ['Plástico corrugado', 'Corrugated plastic'],
  pathPlasticBought: ['Se arregló con lo que tenía', 'Managed with what was there'],
  pathPlasticLeft: ['Nada. No le alcanzó', 'Nothing. It ran short'],
  pathAskedTitle: ['Qué nos contaron otros estudiantes', 'What other students told us'],
  pathAskedNote: ['Son tres experiencias iniciales. Queremos probar la propuesta con más estudiantes de diseño y arquitectura de Resistencia.', 'These are three early experiences. We want to test the idea with more design and architecture students in Resistencia, Argentina.'],
} satisfies Record<string, [string, string]>
