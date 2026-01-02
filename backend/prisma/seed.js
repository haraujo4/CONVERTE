import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
    const hashedPassword = await bcrypt.hash('123', 10);

    const admin = await prisma.user.upsert({
        where: { email: 'admin@escola.com' },
        update: { password: hashedPassword },
        create: {
            email: 'admin@escola.com',
            name: 'Admin Gestor',
            password: hashedPassword,
            role: 'GESTOR',
            status: 'OFFLINE'
        },
    });

    const tele = await prisma.user.upsert({
        where: { email: 'tele@escola.com' },
        update: { password: hashedPassword },
        create: {
            email: 'tele@escola.com',
            name: 'Operador Telemarketing',
            password: hashedPassword,
            role: 'TELEMARKETING',
            status: 'OFFLINE'
        },
    });

    console.log({ admin, tele });

    // Seed Lead Origins
    const origins = ['Site', 'Instagram', 'Facebook', 'Indicação', 'Google Ads', 'WhatsApp'];
    for (const name of origins) {
        await prisma.leadOrigin.upsert({
            where: { name },
            update: {},
            create: { name, active: true }
        });
    }
    console.log('Lead Origins seeded');

    // Seed Lead Types
    const types = ['NOVO', 'RETRABALHADO'];
    for (const name of types) {
        await prisma.leadType.upsert({
            where: { name },
            update: {},
            create: { name, active: true }
        });
    }
    console.log('Lead Types seeded');
}
main()
    .then(async () => {
        await prisma.$disconnect()
    })
    .catch(async (e) => {
        console.error(e)
        await prisma.$disconnect()
        process.exit(1)
    })
