/*
  Warnings:

  - The values [AVIACAO_COMERCIAL,JATO_EXECUTIVO,CACA,TRANSPORTE_MILITAR] on the enum `Aeronave_subtipo` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterTable
ALTER TABLE `aeronave` MODIFY `subtipo` ENUM('AVIAO_LINHA', 'JATO_CORPORATIVO', 'AVIAO_COMBATE', 'CARGUEIRO_MILITAR') NULL;
