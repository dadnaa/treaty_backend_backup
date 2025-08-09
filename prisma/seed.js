const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Début du remplissage de la base de données...");

  try {
    // Insérer les rôles
    const roles = [
      { id: 1, name: "PATIENT" },
      { id: 2, name: "DIRECTOR" },
      { id: 3, name: "ADMIN" },
      { id: 4, name: "DOCTOR" },
    ];
    await prisma.role.createMany({ data: roles, skipDuplicates: true });
    console.log("✅ Rôles insérés avec succès");

    
    console.log("🎉 Seed terminé avec succès !");
  } catch (error) {
    console.error("❌ Erreur lors de l'insertion des données :", error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();
