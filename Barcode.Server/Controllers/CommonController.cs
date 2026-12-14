using Microsoft.AspNetCore.Mvc;
using XNK_Services.EF;
using XNK_Services.Services.Common;

namespace XNK.Server.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class CommonController(ICommonServices commonServices) : BaseController
    {
        private readonly ICommonServices _commonServices = commonServices;

        [HttpGet("[action]")]
        public async Task<IActionResult> GetChiNhanh()
        {
            var result = await _commonServices.GetChiNhanhsAsync();
            return Ok(result);
        }
        [HttpGet("[action]")]
        public async Task<IActionResult> GetMyNotifications(int userId)
        {
            try
            {
                var result = await _commonServices.GetDanhSachThongBaoAsync(CurrentChiNhanhId, userId);
                return Ok(result);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Lỗi hệ thống: {ex.Message}");
            }
        }
        [HttpPost("[action]")]
        public async Task<IActionResult> MarkAsReadBulk([FromBody] List<int> thongBaoIds, int userId)
        {
            try
            {
                await _commonServices.MarkReadAsync(userId, thongBaoIds);
                return Ok(new { message = "Đã cập nhật trạng thái đọc thành công." });
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Lỗi hệ thống khi cập nhật trạng thái đọc: {ex.Message}");
            }
        }
        [HttpGet("[action]")]
        public async Task<IActionResult> GetNhaCungCap()
        {
            var result = await _commonServices.GetNhaCungCapsAsync();
            return Ok(result);
        }
        [HttpPost("[action]")]
        public async Task<IActionResult> AddNhaCungCap([FromBody] Supplier nhaCungCap)
        {
            try
            {
                int newId = await _commonServices.AddNhaCungCapAsync(nhaCungCap);
                return Ok(new { message = "Thêm nhà cung cấp thành công.", Id = newId });
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Lỗi hệ thống khi thêm nhà cung cấp: {ex.Message}");
            }
        }
        [HttpPut("[action]")]
        public async Task<IActionResult> UpdateNhaCungCap([FromBody] Supplier nhaCungCap)
        {
            try
            {
                int rowsAffected = await _commonServices.UpdateNhaCungCapAsync(nhaCungCap);
                if (rowsAffected > 0)
                {
                    return Ok(new { message = "Cập nhật nhà cung cấp thành công." });
                }
                else
                {
                    return NotFound(new { message = "Không tìm thấy nhà cung cấp để cập nhật." });
                }
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Lỗi hệ thống khi cập nhật nhà cung cấp: {ex.Message}");
            }
        }
        [HttpPost("[action]")]
        public async Task<IActionResult> ChangeStatusNhaCungCap([FromBody] int nhaCungCapId, bool newStatus)
        {
            try
            {
                int rowsAffected = await _commonServices.ChangeStatusNhaCungCapAsync(nhaCungCapId, newStatus);
                if (rowsAffected > 0)
                {
                    return Ok(new { message = "Cập nhật trạng thái nhà cung cấp thành công." });
                }
                else
                {
                    return NotFound(new { message = "Nhà cung cấp không tồn tại." });
                }
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Lỗi hệ thống khi cập nhật trạng thái nhà cung cấp: {ex.Message}");
            }
        }
        [HttpDelete("[action]/{id}")]
        public async Task<IActionResult> DeleteNhaCungCap(int id)
        {
            try
            {
                int rowsAffected = await _commonServices.DeleteNhaCungCapAsync(id);
                if (rowsAffected > 0)
                {
                    return Ok(new { message = "Xóa nhà cung cấp thành công." });
                }
                else
                {
                    return NotFound(new { message = "Nhà cung cấp không tồn tại." });
                }
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Lỗi hệ thống khi xóa nhà cung cấp: {ex.Message}");
            }
        }
        [HttpGet("[action]")]
        public async Task<IActionResult> GetKho()
        {
            var result = await _commonServices.GetKhoAsync();
            return Ok(result);
        }
        [HttpPost("[action]")]
        public async Task<IActionResult> AddKho([FromBody] Warehouse kho)
        {
            try
            {
                int newKhoId = await _commonServices.AddKhoAsync(kho);
                return Ok(new { message = "Thêm kho thành công.", KhoId = newKhoId });
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Lỗi hệ thống khi thêm kho: {ex.Message}");
            }
        }
        [HttpPut("[action]")]
        public async Task<IActionResult> UpdateKho([FromBody] Warehouse kho)
        {
            try
            {
                int rowsAffected = await _commonServices.UpdateKhoAsync(kho);
                if (rowsAffected > 0)
                {
                    return Ok(new { message = "Cập nhật kho thành công." });
                }
                else
                {
                    return NotFound(new { message = "Không tìm thấy kho để cập nhật." });
                }
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Lỗi hệ thống khi cập nhật kho: {ex.Message}");
            }
        }
        [HttpPost("[action]/{id}")]
        public async Task<IActionResult> ChangeStatusKho(int id, [FromBody] bool isActived)
        {
            try
            {
                int rowsAffected = await _commonServices.ChangeStatusKhoAsync(id, isActived);
                if (rowsAffected > 0)
                {
                    return Ok(new { message = "Cập nhật trạng thái kho thành công." });
                }
                else
                {
                    return NotFound(new { message = "Kho không tồn tại." });
                }
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Lỗi hệ thống khi cập nhật trạng thái kho: {ex.Message}");
            }
        }
        [HttpGet("[action]")]
        public async Task<IActionResult> GetKhoByChiNhanh()
        {
            var result = await _commonServices.GetKhoByChiNhanhAsync(CurrentChiNhanhId);
            return Ok(result);
        }
    }
}
