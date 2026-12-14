using XNK_DAL.DapperContext;
using XNK_Services.EF;

namespace XNK_Services.Services.Common
{
    // Chứa các service nhỏ
    public class CommonServices : ICommonServices
    {
        private readonly IDapperContext _dapperContext;
        public CommonServices(IDapperContext dapperContext)
        {
            _dapperContext = dapperContext;
        }
        public async Task<IEnumerable<ChiNhanh>> GetChiNhanhsAsync()
        {
            string sql = @"SELECT * FROM ChiNhanh";
            return await _dapperContext.GetSQLAsync<ChiNhanh>(sql);
        }
        public async Task<IEnumerable<ThongBaoDTO>> GetDanhSachThongBaoAsync(int chiNhanhId, int userId)
        {
            string sql = @"
                SELECT tb.Id, tb.NoiDung, tb.CreatedAt, tb.ChiNhanhId,
                    CASE 
                        WHEN dtb.UserId IS NOT NULL THEN 1 
                        ELSE 0 
                    END AS IsRead
                FROM ThongBao tb
                LEFT JOIN DocThongBao dtb ON tb.Id = dtb.ThongBaoId AND dtb.UserId = @UserId
                WHERE tb.ChiNhanhId = @ChiNhanhId
                ORDER BY tb.CreatedAt DESC"; // Thông báo mới nhất luôn xếp lên đầu tiên

            return await _dapperContext.GetSQLAsync<ThongBaoDTO>(sql, new { ChiNhanhId = chiNhanhId, UserId = userId });
        }
        public async Task<bool> MarkReadAsync(int userId, List<int> listThongBaoIds)
        {
            if (listThongBaoIds == null || !listThongBaoIds.Any()) return true;

            string sql = @"
                INSERT INTO DocThongBao (ThongBaoId, UserId)
                SELECT tbId, @UserId
                FROM (
                    SELECT Id AS tbId 
                    FROM ThongBao 
                    WHERE Id IN @ListThongBaoIds
                ) AS Temp
                WHERE NOT EXISTS (
                    SELECT 1 FROM DocThongBao
                    WHERE ThongBaoId = Temp.tbId AND UserId = @UserId)";

            int rowsAffected = await _dapperContext.ExecuteSQLAsync(sql, new
            {
                UserId = userId,
                ListThongBaoIds = listThongBaoIds // Truyền nguyên cái List/Array vào đây
            });

            return rowsAffected > 0;
        }
        // lấy nhà cung cấp
        public async Task<IEnumerable<Supplier>> GetNhaCungCapsAsync()
        {
            string sql = @"SELECT * FROM Supplier WHERE IsDeleted = 0 ORDER BY Id DESC";
            return await _dapperContext.GetSQLAsync<Supplier>(sql);
        }
        //thêm và sửa nhà cung cấp Supplier
        public async Task<int> AddNhaCungCapAsync(Supplier nhaCungCap)
        {
            string sql = @"
                INSERT INTO Supplier (Name, Code, Phone, Address, IsActived, IsDeleted, CreatedAt)
                VALUES (@Name, @Code, @Phone, @Address, 1, 0, GETDATE());
                SELECT CAST(SCOPE_IDENTITY() as int);"; // Lấy ID vừa thêm
            return await _dapperContext.ExecuteScalarAsync<int>(sql, new
            {
                nhaCungCap.Name,
                nhaCungCap.Code,
                nhaCungCap.Phone,
                nhaCungCap.Address
            });
        }
        public async Task<int> UpdateNhaCungCapAsync(Supplier nhaCungCap)
        {
            string sql = @"
                UPDATE Supplier
                SET Name = @Name, Code = @Code, Phone = @Phone, Address = @Address
                WHERE Id = @Id";
            return await _dapperContext.ExecuteSQLAsync(sql, new
            {
                nhaCungCap.Id,
                nhaCungCap.Code,
                nhaCungCap.Name,
                nhaCungCap.Phone,
                nhaCungCap.Address
            });
        }
        // xoá nhà cung cấp
        public async Task<int> DeleteNhaCungCapAsync(int id)
        {
            string sql = @"
                UPDATE Supplier
                SET IsDeleted = 1
                WHERE Id = @Id";
            return await _dapperContext.ExecuteSQLAsync(sql, new { Id = id });
        }
        public async Task<int> ChangeStatusNhaCungCapAsync(int nhaCungCapId, bool isActive)
        {
            string sql = @"
                UPDATE Supplier
                SET IsActive = @IsActive
                WHERE Id = @Id";
            return await _dapperContext.ExecuteSQLAsync(sql, new { Id = nhaCungCapId, IsActive = isActive });
        }
        public async Task<IEnumerable<Warehouse>> GetKhoAsync()
        {
            string sql = @"SELECT * FROM Warehouse ORDER BY Id DESC";
            return await _dapperContext.GetSQLAsync<Warehouse>(sql);
        }
        //thêm kho mới
        public async Task<int> AddKhoAsync(Warehouse kho)
        {
            string sql = @"
                INSERT INTO Warehouse (Name, Code, ChiNhanhId, CreatedAt, IsActived)
                VALUES (@Name, @Code, @ChiNhanhId, GETDATE(), 1);
                SELECT CAST(SCOPE_IDENTITY() as int);"; // Lấy ID vừa thêm
            return await _dapperContext.ExecuteScalarAsync<int>(sql, new
            {
                kho.Name,
                kho.Code,
                kho.ChiNhanhId,
            });
        }
        //sửa kho
        public async Task<int> UpdateKhoAsync(Warehouse kho)
        {
            string sql = @"
                UPDATE Warehouse
                SET Name = @Name, Code = @Code, ChiNhanhId = @ChiNhanhId
                WHERE Id = @Id";
            return await _dapperContext.ExecuteSQLAsync(sql, new
            {
                kho.Name,
                kho.Code,
                kho.ChiNhanhId,
                kho.Id
            });
        }
        // thay đổi trạng thái kho
        public async Task<int> ChangeStatusKhoAsync(int id, bool isActived)
        {
            string sql = @"
                UPDATE Warehouse
                SET IsActived = @IsActived
                WHERE Id = @Id";
            return await _dapperContext.ExecuteSQLAsync(sql, new { Id = id, IsActived = isActived });
        }
        public async Task<IEnumerable<Warehouse>> GetKhoByChiNhanhAsync(int chiNhanhId)
        {
            string sql = @"SELECT * FROM Warehouse WHERE ChiNhanhId = @ChiNhanhId AND IsActived = 1 ORDER BY Id DESC";
            return await _dapperContext.GetSQLAsync<Warehouse>(sql, new { ChiNhanhId = chiNhanhId });
        }
    }
}
