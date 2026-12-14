using XNK_DAL.DapperContext;
using XNK_Services.DTO;

namespace XNK_Services.Services.StockBalance
{
    public class StockBalanceServices : IStockBalanceServices
    {
        private readonly IDapperContext _dapperContext;
        public StockBalanceServices(IDapperContext dapperContext)
        {
            _dapperContext = dapperContext;
        }
        public async Task<IEnumerable<TonKhoQuaTangDto>> GetTonKhoAsync(int chiNhanhId, string? keyword = null,
            int pageNumber = 1, int pageSize = 10)
        {
            var parameters = new
            {
                ChiNhanhId = chiNhanhId,
                Keyword = string.IsNullOrWhiteSpace(keyword) ? null : keyword.Trim(),
                PageNumber = Math.Max(pageNumber, 1),
                PageSize = Math.Clamp(pageSize, 1, 100)
            };
            return await _dapperContext.GetStoreAsync<TonKhoQuaTangDto>("Gift_GetTonKhoByChiNhanh", parameters);
        }

        public async Task<bool> DeleteStockBalanceAsync(int giftPriceId)
        {
            string sql = @"UPDATE GiftPrice SET IsDeleted = 1 WHERE Id = @GiftPriceId";
            var parameters = new { GiftPriceId = giftPriceId };
            int rowsAffected = await _dapperContext.ExecuteSQLAsync(sql, parameters);
            return rowsAffected > 0;
        }
    }
}
