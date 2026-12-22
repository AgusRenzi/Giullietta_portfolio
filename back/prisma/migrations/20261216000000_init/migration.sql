-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateTable
CREATE TABLE "categorias" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "slug" TEXT NOT NULL,

    CONSTRAINT "categorias_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "carteras" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "descripcion" TEXT,
    "precio" INTEGER,
    "precio_oferta" INTEGER,
    "imagen_url" TEXT NOT NULL DEFAULT '',
    "imagenes" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "colores" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "material" TEXT,
    "medidas" TEXT,
    "etiqueta" TEXT,
    "stock" INTEGER,
    "destacada" BOOLEAN NOT NULL DEFAULT false,
    "activa" BOOLEAN NOT NULL DEFAULT true,
    "categoria_id" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "carteras_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "categorias_nombre_key" ON "categorias"("nombre");

-- CreateIndex
CREATE UNIQUE INDEX "categorias_slug_key" ON "categorias"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "carteras_slug_key" ON "carteras"("slug");

-- CreateIndex
CREATE INDEX "carteras_activa_destacada_idx" ON "carteras"("activa", "destacada");

-- CreateIndex
CREATE INDEX "carteras_categoria_id_idx" ON "carteras"("categoria_id");

-- AddForeignKey
ALTER TABLE "carteras" ADD CONSTRAINT "carteras_categoria_id_fkey" FOREIGN KEY ("categoria_id") REFERENCES "categorias"("id") ON DELETE SET NULL ON UPDATE CASCADE;

