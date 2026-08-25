<?php
// includes/footer.php
$is_dev_server = (isset($_SERVER['SERVER_PORT']) && in_array($_SERVER['SERVER_PORT'], ['8080', '8000']));
$base_url = $is_dev_server ? '/' : '/WorkSphere/';
?>
<?php if(isset($_SESSION['user_id'])): ?>
        </div> <!-- End container-fluid -->
    </div> <!-- End content -->
</div> <!-- End wrapper -->
<?php endif; ?>

<!-- Bootstrap 5 JS Bundle with Popper -->
<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/js/bootstrap.bundle.min.js"></script>
<!-- Custom JS -->
<script src="<?= $base_url ?>assets/js/main.js"></script>
</body>
</html>
