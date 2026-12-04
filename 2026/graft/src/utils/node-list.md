# src/utils/node-list.ts

- ILinkedList · interface · L3-L10 — interface ILinkedList<T>
- insertInBegin · method · L4-L4 — insertInBegin(data: T): Node<T>
- insertAtEnd · method · L5-L5 — insertAtEnd(data: T): Node<T>
- deleteNode · method · L6-L6 — deleteNode(node: Node<T>): void
- traverse · method · L7-L7 — traverse(): T[]
- size · method · L8-L8 — size(): number
- search · method · L9-L9 — search(comparator: (data: T) => boolean): Node<T> | null
- LinkedList · class · L12-L79 — class LinkedList<T> implements ILinkedList<T>
- insertAtEnd · method · L15-L29 — public insertAtEnd(data: T): Node<T>
- getLast · function · L20-L22 — getLast = (node: Node<T>): Node<T>
- insertInBegin · method · L31-L41 — public insertInBegin(data: T): Node<T>
- deleteNode · method · L43-L50 — public deleteNode(node: Node<T>): void
- search · method · L52-L61 — public search(comparator: (data: T) => boolean): Node<T> | null
- checkNext · function · L53-L58 — checkNext = (node: Node<T>): Node<T> | null
- traverse · method · L63-L74 — public traverse(): T[]
- addToArray · function · L69-L72 — addToArray = (node: Node<T>): T[]
- size · method · L76-L78 — public size(): number
