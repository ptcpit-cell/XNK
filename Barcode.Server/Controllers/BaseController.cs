using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using XNK_Services.Helpers;

namespace XNK.Server.Controllers
{
    [Authorize]
    public abstract class BaseController : ControllerBase
    {
        protected int CurrentChiNhanhId => HttpContext.Items[HeaderFilter.ItemKey]
            is int id ? id : throw new InvalidOperationException("Không xác định được Chi nhánh.");
    }
}
