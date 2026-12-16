export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      // TODO: Substituir este ficheiro pelas tipagens geradas automaticamente pelo CLI do Supabase
      // usando o comando: npx supabase gen types typescript --project-id "O_SEU_ID" > app/types/database.types.ts
      [key: string]: any
    }
  }
}
