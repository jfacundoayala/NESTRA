/** The made-up people of the example sheets, in both languages. The first name of each pair is the one the data uses. */
export const NAMES = {
  Mateo: 'Matthew', Sofía: 'Sophie', Tomás: 'Thomas', Elena: 'Helen', Pedro: 'Peter', Clara: 'Claire', Pablo: 'Paul', Julia: 'Julia',
  Andrés: 'Andrew', Laura: 'Laura', Marcos: 'Mark', Isabel: 'Isabel', Diego: 'James', Marta: 'Martha', Carlos: 'Charles', Alicia: 'Alice',
  Miguel: 'Michael', Nora: 'Nora', Jorge: 'George', Raquel: 'Rachel', Daniel: 'Daniel', Irene: 'Irene', Luis: 'Louis', Paula: 'Paula',
  Felipe: 'Philip', Susana: 'Susan', Hugo: 'Hugo', Teresa: 'Theresa', Simón: 'Simon', Silvia: 'Sylvia', Adrián: 'Adrian', Olivia: 'Olivia',
  Samuel: 'Samuel', Eva: 'Eve', Martín: 'Martin', Renata: 'Renata', Bruno: 'Bruno', Julieta: 'Juliet', Gabriel: 'Gabriel', Dora: 'Dora',
  Martina: 'Martina', Lucas: 'Luke', Rosa: 'Rose',
} as const
export type Name = keyof typeof NAMES
