
using System.Data.Entity;
namespace XNK_Services.EF
{
    public class Db : DbContext
    {
        public Db() : base("DefaultConnection")
        {
        }

        public DbSet<User> Users { get; set; }
        public DbSet<Permission> Permission { get; set; }
        public DbSet<UserRoles> UserRoles { get; set; }
        public DbSet<RolePermission> RolePermission { get; set; }
        public DbSet<Role> Roles { get; set; }
        public DbSet<ChiNhanh> ChiNhanh { get; set; }
        public DbSet<ThongBao> ThongBao { get; set; }
        public DbSet<DocThongBao> DocThongBao { get; set; }
        public DbSet<Gift> Gift { get; set; }
        public DbSet<GiftPrice> GiftPrice { get; set; }
        public DbSet<GiftType> GiftType { get; set; }
        public DbSet<Warehouse> Warehouse { get; set; }
        public DbSet<StockBalance> StockBalance { get; set; }
        public DbSet<Supplier> Supplier { get; set; }
        public DbSet<Size> Size { get; set; }
        public DbSet<Color> Color { get; set; }
        public DbSet<Logo> Logo { get; set; }
    }
}

