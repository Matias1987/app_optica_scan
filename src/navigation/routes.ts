export type Routes = {
  Inicio: { vendedor?: { id: number; nombre: string } } | undefined;
  Dni: undefined;
  Receta: undefined;
  Vendedores: undefined;
  Resumen: { vendedorNombre?: string } | undefined;
};
