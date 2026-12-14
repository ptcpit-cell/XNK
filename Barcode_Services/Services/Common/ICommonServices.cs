using XNK_Services.EF;

namespace XNK_Services.Services.Common
{
    public interface ICommonServices
    {
        Task<IEnumerable<ChiNhanh>> GetChiNhanhsAsync();
        Task<IEnumerable<ThongBaoDTO>> GetDanhSachThongBaoAsync(int chiNhanhId, int userId);
        Task<bool> MarkReadAsync(int userId, List<int> listThongBaoIds);
        Task<IEnumerable<Supplier>> GetNhaCungCapsAsync();
        Task<int> AddNhaCungCapAsync(Supplier nhaCungCap);
        Task<int> UpdateNhaCungCapAsync(Supplier nhaCungCap);
        Task<int> ChangeStatusNhaCungCapAsync(int id, bool isActive);
        Task<int> DeleteNhaCungCapAsync(int id);
        Task<IEnumerable<Warehouse>> GetKhoAsync();
        Task<int> AddKhoAsync(Warehouse kho);
        Task<int> UpdateKhoAsync(Warehouse kho);
        Task<int> ChangeStatusKhoAsync(int id, bool isActived);
        Task<IEnumerable<Warehouse>> GetKhoByChiNhanhAsync(int chiNhanhId);
    }
}
