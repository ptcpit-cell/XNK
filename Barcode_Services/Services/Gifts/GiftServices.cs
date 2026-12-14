using XNK_DAL.DapperContext;
using XNK_Services.DTO;
using XNK_Services.EF;

namespace XNK_Services.Services.Gifts
{
    public class GiftServices(IDapperContext dapperContext) : IGiftServices
    {
        private readonly IDapperContext _dapperContext = dapperContext;
        public async Task<IEnumerable<DanhMucQuaTangDto>> GetDanhMucAsync(string? keyword = null, int pageNumber = 1, int pageSize = 10)
        {
            var parameters = new
            {
                Keyword = string.IsNullOrWhiteSpace(keyword) ? null : keyword.Trim(),
                PageNumber = Math.Max(pageNumber, 1),
                PageSize = Math.Clamp(pageSize, 1, 100)
            };
            return await _dapperContext.GetStoreAsync<DanhMucQuaTangDto>("Gift_GetDanhMuc", parameters);
        }
        public async Task<int?> CreateGiftAsync(Gift req, int createdBy)
        {
            string sql = @"
                INSERT INTO Gift (Code, Name, SupplierId, MauId, SizeId, LogoId, OriginPrice, IsActive, CreatedBy, IsDeleted)
                OUTPUT INSERTED.Id
                SELECT @Code, @Name, @SupplierId, @MauId, @SizeId, @LogoId, @OriginPrice, @IsActive, @CreatedBy, 0
                WHERE NOT EXISTS (SELECT 1 FROM dbo.Gift WHERE Code = @Code);";

            return await _dapperContext.ExecuteSQLAsync(sql, new
            {
                Code = req.Code.Trim(),
                Name = req.Name.Trim(),
                req.SupplierId,
                req.MauId,
                req.SizeId,
                req.LogoId,
                req.OriginPrice,
                req.IsActive,
                CreatedBy = createdBy
            });
        }
        public async Task<bool> UpdateGiftAsync(Gift req)
        {
            string sql = @"UPDATE Gift
                SET Code = @Code, Name = @Name, SupplierId = @SupplierId, MauId = @MauId, SizeId = @SizeId, LogoId = @LogoId, OriginPrice = @OriginPrice, IsActive = @IsActive
                WHERE Id = @Id";

            int rows = await _dapperContext.ExecuteSQLAsync(sql, new
            {
                req.Id,
                Name = req.Name.Trim(),
                Code = req.Code.Trim(),
                req.SupplierId,
                req.MauId,
                req.SizeId,
                req.LogoId,
                req.OriginPrice,
                req.IsActive
            });
            return rows > 0;
        }
        // Xoá trong danh mục chung, không xoá trong kho
        public async Task<bool> DeleteGiftAsync(int giftId)
        {
            string sql = @"UPDATE Gift SET IsDeleted = 1 WHERE Id = @GiftId";
            var parameters = new { GiftId = giftId };
            int rowsAffected = await _dapperContext.ExecuteSQLAsync(sql, parameters);
            return rowsAffected > 0;
        }
        //get loại quà
        public async Task<IEnumerable<GiftType>> GetGiftTypesAsync()
        {
            string sql = @"SELECT * FROM GiftType WHERE IsDeleted = 0 ORDER BY Id DESC";
            return await _dapperContext.GetSQLAsync<GiftType>(sql);
        }
        // tạo loại quà
        public async Task<int?> CreateGiftTypeAsync(GiftType req)
        {
            string sql = @"
                INSERT INTO GiftType (Name, IsActived, IsDeleted)
                OUTPUT INSERTED.Id
                SELECT @Name, @IsActived, 0
                WHERE NOT EXISTS (SELECT 1 FROM dbo.GiftType WHERE Name = @Name AND IsDeleted = 0);";
            return await _dapperContext.ExecuteSQLAsync(sql, new
            {
                Name = req.Name.Trim(),
                req.IsActived
            });
        }
        //sửa loại quà
        public async Task<int> UpdateGiftTypeAsync(GiftType req)
        {
            string sql = @"
                IF EXISTS (SELECT 1 FROM GiftType WHERE Name = @Name AND Id <> @Id AND IsDeleted = 0)
                    SELECT 2;
                ELSE
                BEGIN
                    UPDATE GiftType SET Name = @Name, IsActived = @IsActived
                    WHERE Id = @Id AND IsDeleted = 0;
                    SELECT CASE WHEN @@ROWCOUNT > 0 THEN 1 ELSE 0 END;
                END";
            int rows = await _dapperContext.ExecuteSQLAsync(sql, new
            {
                req.Id,
                Name = req.Name.Trim(),
                req.IsActived
            });
            return await _dapperContext.ExecuteScalarAsync<int>(sql, new { req.Id, Name = req.Name.Trim(), req.IsActived });
        }
        //xoá loại quà
        public async Task<bool> DeleteGiftTypeAsync(int giftTypeId)
        {
            string sql = @"UPDATE GiftType SET IsDeleted = 1 WHERE Id = @Id AND IsDeleted = 0";
            var parameters = new { Id = giftTypeId };
            int rowsAffected = await _dapperContext.ExecuteSQLAsync(sql, parameters);
            return rowsAffected > 0;
        }
    }
}
