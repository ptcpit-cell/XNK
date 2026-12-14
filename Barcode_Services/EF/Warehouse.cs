namespace XNK_Services.EF
{
    public class Warehouse
    {
        public int Id { get; set; }
        public int ChiNhanhId { get; set; }
        public string? Code { get; set; }
        public string? Name { get; set; }
        public bool IsActived { get; set; }
        public DateTime CreatedAt { get; set; }
    }
}
