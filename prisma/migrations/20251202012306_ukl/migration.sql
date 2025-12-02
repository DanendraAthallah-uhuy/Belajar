-- AlterTable
ALTER TABLE `users` MODIFY `role` ENUM('admin', 'kasir', 'customer') NOT NULL;
