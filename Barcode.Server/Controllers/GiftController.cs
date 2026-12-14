using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using XNK_Services.EF;
using XNK_Services.Services.Gifts;
using XNK_Services.Services.StockBalance;

namespace XNK.Server.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class GiftController(IStockBalanceServices stockBalanceServices, IGiftServices giftServices) : BaseController
    {
        private readonly IStockBalanceServices _stockBalanceServices = stockBalanceServices;
        private readonly IGiftServices _giftServices = giftServices;

        [HttpGet("[action]")] // Lấy tồn kho quà tặng theo chi nhánh
        public async Task<IActionResult> GetTonKhoQuaTang([FromQuery] string? keyword, [FromQuery] int pageNumber = 1, [FromQuery] int pageSize = 10)
        {
            var items = (await _stockBalanceServices.GetTonKhoAsync(CurrentChiNhanhId, keyword, pageNumber, pageSize)).ToList();
            int total = items.Count > 0 ? items[0].TongSoDong : 0;
            return Ok(new { total, items });
        }
        [HttpGet("[action]")] // Lấy danh mục quà tặng kho chung
        public async Task<IActionResult> GetDanhMucQuaTang([FromQuery] string? keyword, [FromQuery] int pageNumber = 1, [FromQuery] int pageSize = 10)
        {
            var items = (await _giftServices.GetDanhMucAsync(keyword, pageNumber, pageSize)).ToList();
            int total = items.Count > 0 ? items[0].TongSoDong : 0;
            return Ok(new { total, items });
        }
        [HttpDelete("[action]")] // Xoá quà tặng trong danh mục chung, không xoá trong kho
        public async Task<IActionResult> DeleteQuaTang(int giftId)
        {
            var result = await _giftServices.DeleteGiftAsync(giftId);
            if (!result)
            {
                return NotFound();
            }
            return Ok();
        }
        [HttpPost("[action]")] // Thêm quà tặng vào danh mục chung
        public async Task<IActionResult> CreateGift([FromBody] Gift req)
        {
            int userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);   // lấy từ token, không nhận từ client
            int? id = await _giftServices.CreateGiftAsync(req, userId);
            return id is null ? Conflict("Mã quà đã tồn tại.") : Ok(new { id });
        }
        [HttpPut("[action]")] // Cập nhật quà tặng trong danh mục chung
        public async Task<IActionResult> UpdateGift([FromBody] Gift req)
        {
            bool ok = await _giftServices.UpdateGiftAsync(req);
            return ok ? Ok() : NotFound("Không tìm thấy quà trong danh mục.");
        }
        [HttpDelete("[action]")] // Xoá quà tặng trong kho theo chi nhánh
        public async Task<IActionResult> DeleteTonKhoQuaTang(int giftPriceId)
        {
            var result = await _stockBalanceServices.DeleteStockBalanceAsync(giftPriceId);
            if (!result)
            {
                return NotFound();
            }
            return Ok();
        }
        [HttpDelete("[action]")]
        public async Task<IActionResult> DeleteDanhMucQuaTang(int giftId)
        {
            var result = await _giftServices.DeleteGiftAsync(giftId);
            if (!result)
            {
                return NotFound();
            }
            return Ok();
        }
        [HttpGet("[action]")]
        public async Task<IActionResult> GetGiftTypes()
        {
            var items = await _giftServices.GetGiftTypesAsync();
            return Ok(items);
        }
        [HttpPost("[action]")]
        public async Task<IActionResult> AddGiftType([FromBody] GiftType req)
        {
            if (string.IsNullOrWhiteSpace(req.Name))
                return BadRequest(new { message = "Tên loại quà không được để trống." });

            int? id = await _giftServices.CreateGiftTypeAsync(req);
            return id is null ? Conflict(new { message = "Loại quà đã tồn tại." }) : Ok(new { id });
        }
        [HttpPut("[action]")]
        public async Task<IActionResult> UpdateGiftType([FromBody] GiftType req)
        {
            if (string.IsNullOrWhiteSpace(req.Name))
                return BadRequest(new { message = "Tên loại quà không được để trống." });

            return await _giftServices.UpdateGiftTypeAsync(req) switch
            {
                1 => Ok(new { message = "Cập nhật thành công." }),
                2 => Conflict(new { message = "Tên loại quà đã tồn tại." }),
                _ => NotFound(new { message = "Không tìm thấy loại quà." })
            };
        }
        [HttpDelete("[action]")]
        public async Task<IActionResult> DeleteGiftType(int giftTypeId)
        {
            var result = await _giftServices.DeleteGiftTypeAsync(giftTypeId);
            if (!result)
            {
                return NotFound();
            }
            return Ok();
        }
    }
}
