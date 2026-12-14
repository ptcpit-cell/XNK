using XNK_Services.DTO;
using XNK_Services.EF;

namespace XNK_Services.Services.Gifts
{
    public interface IGiftServices
    {
        Task<IEnumerable<DanhMucQuaTangDto>> GetDanhMucAsync(string? keyword = null, int pageNumber = 1, int pageSize = 10);
        Task<bool> DeleteGiftAsync(int giftId);
        Task<int?> CreateGiftAsync(Gift req, int createdBy);
        Task<bool> UpdateGiftAsync(Gift req);
        Task<IEnumerable<GiftType>> GetGiftTypesAsync();
        Task<int?> CreateGiftTypeAsync(GiftType req);
        Task<int> UpdateGiftTypeAsync(GiftType req);
        Task<bool> DeleteGiftTypeAsync(int giftTypeId);
    }
}
