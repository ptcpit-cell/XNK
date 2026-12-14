using XNK_Services.DTO;

namespace XNK_Services.Services.StockBalance
{
    public interface IStockBalanceServices
    {
        Task<IEnumerable<TonKhoQuaTangDto>> GetTonKhoAsync(int chiNhanhId, string? keyword = null,
            int pageNumber = 1, int pageSize = 10);
        Task<bool> DeleteStockBalanceAsync(int giftPriceId);
    }
}
